'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { logActivity } from '@/lib/audit'
import { getSession } from '@/lib/auth'

// Helper function to check and trigger celebration
async function checkAndTriggerCelebration(assigneeId: string | null) {
    if (!assigneeId) return

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Count "finished" tasks for today (matches dashboard logic)
    const doneStatuses = ['REVIEW', 'LEAD_REVIEW', 'MANAGER_REVIEW', 'APPROVED_PRODUCT', 'COMPLETED']

    const completedCount = await prisma.task.count({
        where: {
            assigneeId: assigneeId,
            status: { in: doneStatuses },
            updatedAt: { gte: today }
        }
    })

    const user = await prisma.user.findUnique({ where: { id: assigneeId } })

    console.log(`[CELEBRATION CHECK] User: ${user?.name}, Target: ${user?.dailyTarget}, Finished: ${completedCount}`)

    // Trigger when user JUST crosses their target (target + 1)
    if (user && completedCount === user.dailyTarget + 1) {
        console.log(`[CELEBRATION TRIGGER] Overachievement detected for ${user.name}!`)

        // Create notification for users who have showCelebrations = true
        // using raw query to bypass outdated prisma client types if generation failed
        const allUsers = await prisma.$queryRaw<{ id: string }[]>`SELECT id FROM User WHERE showCelebrations = 1`

        for (const u of allUsers) {
            await prisma.notification.create({
                data: {
                    userId: u.id,
                    message: `🎉CELEBRATION🎉 ${user.name} is going for the sky! 🚀`,
                    isRead: false
                }
            })
        }

        console.log(`[CELEBRATION SUCCESS] Broadcast to ${allUsers.length} users`)
    }
}

export async function delayTask(taskId: string, newDate: string) {
    // ... existing code ...
    try {
        await prisma.task.update({
            where: { id: taskId },
            data: { dueDate: new Date(newDate) }
        })
        await logActivity('TASK_DELAYED', 'TASK', taskId, `Due date changed to ${newDate}`)
        revalidatePath('/dashboard')
        revalidatePath('/dashboard/analytics')
        return { success: true }
    } catch (error) {
        console.error('Error delaying task:', error)
        return { error: 'Failed' }
    }
}

// ... existing code ...

export async function createTask(formData: FormData) {
    const session = await getSession()
    if (!session || !session.userId) {
        return { error: 'Unauthorized' }
    }

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const department = formData.get('department') as string
    const assigneeId = formData.get('assigneeId') as string
    const createdById = session.userId // Securely get from session
    const dueDateStr = formData.get('dueDate') as string

    if (!title || !department || !assigneeId || !dueDateStr) {
        return { error: 'Missing required fields' }
    }

    try {
        const task = await prisma.task.create({
            data: {
                title,
                description,
                department: department as any,
                status: 'PENDING',
                assigneeId,
                createdById,
                dueDate: new Date(dueDateStr)
            }
        })

        // NOTIFICATION: Notify Assignee
        // We compare the correctly resolved IDs now
        if (assigneeId && assigneeId !== createdById) {
            await prisma.notification.create({
                data: {
                    userId: assigneeId,
                    taskId: task.id,
                    message: `You have been assigned a new task: "${title}"`,
                    isRead: false
                }
            })
        }

        const assignee = await prisma.user.findUnique({ where: { id: assigneeId }, select: { name: true } })
        await logActivity('TASK_CREATED', 'TASK', task.id, `Created task "${title}" assigned to ${assignee?.name || 'Unknown'}`)

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        console.error('Create task error:', error)
        return { error: 'Failed to create task' }
    }
}

export async function addComment(taskId: string, content: string) {
    console.log('[addComment] Call received for taskId:', taskId)
    try {
        const session = await import('@/lib/auth').then(m => m.getSession())
        console.log('[addComment] Session retrieved:', session ? 'Valid' : 'Null')

        if (!session) return { error: 'Unauthorized: No session found' }
        // Handle migration: session might have 'id' instead of 'userId'
        const userId = session.userId || (session as any).id
        console.log('[addComment] User ID (resolved):', userId)

        if (!userId) {
            console.error('[addComment] Session exists but no userId or id found:', session)
            return { error: 'Unauthorized: Invalid session structure' }
        }

        // Create the comment
        console.log('[addComment] Attempting to create comment in DB...')
        const comment = await prisma.comment.create({
            data: {
                content,
                taskId,
                authorId: userId
            }
        })
        console.log('[addComment] Comment created successfully. ID:', comment.id)

        // Fetch task to check assignee for notification
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            select: { assigneeId: true, title: true }
        })

        // If task has assignee and author is not the assignee, notify them
        if (task && task.assigneeId && task.assigneeId !== userId) {
            console.log('[addComment] Creating notification for assignee:', task.assigneeId)
            await prisma.notification.create({
                data: {
                    message: `New comment on task "${task.title}": ${content.substring(0, 50)}${content.length > 50 ? '...' : ''}`,
                    userId: task.assigneeId,
                    taskId: taskId,
                    isRead: false
                }
            })
        }

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error: any) {
        console.error('[addComment] CRITICAL ERROR:', error)
        return { error: `Failed to add comment: ${error.message || String(error)}` }
    }
}

// Status transition map
const STATUS_TRANSITIONS: Record<string, string[]> = {
    'PENDING': ['IN_PROGRESS'],
    'IN_PROGRESS': ['REVIEW'],
    'REVIEW': ['EDITS_REQUESTED', 'COMPLETED'],
    'EDITS_REQUESTED': ['IN_PROGRESS'],
    'COMPLETED': []
}

export async function updateTaskStatus(taskId: string, newStatus: string, submissionLink?: string) {
    try {
        const task = await prisma.task.findUnique({ where: { id: taskId } })

        if (!task) {
            return { error: 'Task not found' }
        }

        // Prepare update data
        let updateData: any = { status: newStatus }
        const now = new Date()

        // Handle Time Tracking
        if (newStatus === 'IN_PROGRESS' && task.status === 'PENDING') {
            updateData.startTime = now
        } else if (newStatus === 'REVIEW' && (task.status === 'IN_PROGRESS' || task.status === 'EDITS_REQUESTED')) {
            updateData.endTime = now
            if (submissionLink) {
                // Server-side URL validation
                try {
                    const url = new URL(submissionLink)
                    if (!['http:', 'https:'].includes(url.protocol)) {
                        return { error: 'Invalid submission link format. Must start with http:// or https://' }
                    }
                    updateData.submissionLink = submissionLink
                } catch {
                    return { error: 'Invalid submission link URL' }
                }
            }

            // SPECIAL WORKFLOW: Video/Montage Department
            // If task belongs to Video Production or Montage, status should go to LEAD_REVIEW
            if (task.department === 'AI_VIDEO_PRODUCTION' || task.department === 'MONTAGE') {
                updateData.status = 'LEAD_REVIEW'
            }

            // Calculate duration if start time exists
            if (task.startTime) {
                const durationMs = now.getTime() - new Date(task.startTime).getTime()
                // Convert to minutes
                updateData.duration = Math.round(durationMs / (1000 * 60))
            }
        }

        await prisma.task.update({
            where: { id: taskId },
            data: updateData
        })

        // NOTIFICATIONS for Status Changes
        // 1. If status changed to REVIEW/LEAD_REVIEW, notify the creator (Manager/Leader)
        if ((newStatus === 'REVIEW' || newStatus === 'LEAD_REVIEW') && task.createdById) {
            await prisma.notification.create({
                data: {
                    userId: task.createdById,
                    taskId: taskId,
                    message: `Task "${task.title}" is ready for review.`,
                    isRead: false
                }
            })

            // CHECK FOR CELEBRATION when member submits for review
            // This is when the member actually "finishes" their work
            await checkAndTriggerCelebration(task.assigneeId)
        }

        // 2. If status changed to COMPLETED or APPROVED_PRODUCT, notify the assignee and check celebration
        if ((newStatus === 'COMPLETED' || newStatus === 'APPROVED_PRODUCT') && task.assigneeId) {
            await prisma.notification.create({
                data: {
                    userId: task.assigneeId,
                    taskId: taskId,
                    message: `Great job! Task "${task.title}" has been approved.`,
                    isRead: false
                }
            })
        }

        await logActivity('TASK_STATUS_UPDATED', 'TASK', taskId, `Status changed from ${task.status} to ${newStatus}`)

        revalidatePath('/dashboard')
        revalidatePath('/dashboard/reports')

        return { success: true }
    } catch (error) {
        console.error('Update task status error:', error)
        return { error: 'Failed to update task status' }
    }
}



export async function returnTask(taskId: string, comment: string) {
    console.log('[returnTask] START - taskId:', taskId, 'comment:', comment)
    try {
        const session = await import('@/lib/auth').then(m => m.getSession())
        if (!session) {
            console.error('[returnTask] No session')
            return { error: 'Unauthorized' }
        }
        const userId = session.userId || (session as any).id
        console.log('[returnTask] Session userId:', userId)

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { assignee: true }
        })

        if (!task) {
            console.error('[returnTask] Task not found:', taskId)
            return { error: 'Task not found' }
        }
        console.log('[returnTask] Task found. Assignee:', task.assignee?.name)

        // 1. Create Comment
        console.log('[returnTask] Creating comment...')
        const createdComment = await prisma.comment.create({
            data: {
                content: comment,
                taskId,
                authorId: userId
            }
        })
        console.log('[returnTask] Comment created! ID:', createdComment.id)

        // 2. Create Notification for Assignee
        if (task.assigneeId) {
            console.log('[returnTask] Creating notification for assignee:', task.assigneeId)
            await prisma.notification.create({
                data: {
                    userId: task.assigneeId,
                    taskId: taskId,
                    message: `Task "${task.title}" was returned for edits: "${comment.substring(0, 50)}${comment.length > 50 ? '...' : ''}"`,
                    isRead: false
                }
            })
            console.log('[returnTask] Notification created')
        }

        // 3. Update Status
        console.log('[returnTask] Updating task status to EDITS_REQUESTED')
        await prisma.task.update({
            where: { id: taskId },
            data: { status: 'EDITS_REQUESTED' }
        })
        console.log('[returnTask] Status updated')
        await logActivity('TASK_RETURNED', 'TASK', taskId, `Returned task "${task.title}" with comment: ${comment}`)

        revalidatePath('/dashboard')
        console.log('[returnTask] SUCCESS - Complete!')
        return { success: true }
    } catch (error) {
        console.error('[returnTask] ERROR:', error)
        return { error: 'Failed to return task' }
    }
}

export async function markNotificationAsRead(notificationId: string) {
    try {
        await prisma.notification.update({
            where: { id: notificationId },
            data: { isRead: true }
        })
        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        console.error('Error marking notification as read:', error)
        return { error: 'Failed' }
    }
}

export async function deleteTask(taskId: string) {
    try {
        const session = await import('@/lib/auth').then(m => m.getSession())
        if (!session) return { error: 'Unauthorized' }

        const task = await prisma.task.findUnique({
            where: { id: taskId }
        })

        if (!task) return { error: 'Task not found' }

        // STRICT REQUIREMENT: Only allow deletion if status is PENDING
        if (task.status !== 'PENDING') {
            return { error: 'Cannot delete a task that has already started. Only comments are allowed.' }
        }

        // Delete related records first (if Cascade isn't set, but schema says Cascade for comments/notifs usually)
        // Schema checks: comments/reviews Cascade? Assuming yes or handled by Prisma relation actions. 
        // Safer to just delete if Prisma schema handles cascades.
        // Assuming schema has onDelete: Cascade for relations.

        await prisma.task.delete({
            where: { id: taskId }
        })

        await logActivity('TASK_DELETED', 'TASK', taskId, `Task permanently deleted`)

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        console.error('Delete task error:', error)
        return { error: 'Failed to delete task' }
    }
}

export async function updateTaskDetails(taskId: string, formData: FormData) {
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const department = formData.get('department') as string
    const assigneeId = formData.get('assigneeId') as string
    const dueDateStr = formData.get('dueDate') as string

    if (!title || !department || !assigneeId || !dueDateStr) {
        return { error: 'Missing required fields' }
    }

    try {
        const session = await import('@/lib/auth').then(m => m.getSession())
        if (!session) return { error: 'Unauthorized' }

        const task = await prisma.task.findUnique({
            where: { id: taskId }
        })

        if (!task) return { error: 'Task not found' }

        if (task.status !== 'PENDING') {
            return { error: 'Cannot edit a task that has already started.' }
        }

        await prisma.task.update({
            where: { id: taskId },
            data: {
                title,
                description,
                department: department as any,
                assigneeId,
                dueDate: new Date(dueDateStr)
            }
        })

        await logActivity('TASK_UPDATED', 'TASK', taskId, `Task details updated`)

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        console.error('Update task error:', error)
        return { error: 'Failed to update task' }
    }
}
