'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function delayTask(taskId: string, newDate: string) {
    try {
        await prisma.task.update({
            where: { id: taskId },
            data: { dueDate: new Date(newDate) }
        })
        revalidatePath('/dashboard')
        revalidatePath('/dashboard/analytics')
        return { success: true }
    } catch (error) {
        console.error('Error delaying task:', error)
        return { error: 'Failed' }
    }
}

export async function addComment(taskId: string, content: string) {
    try {
        // Need to find author ID ideally, but for now we might need to assume 
        // usage inside authenticated context. However, actions usually need auth check.
        // I will import getSession.
        const session = await import('@/lib/auth').then(m => m.getSession())
        if (!session) return { error: 'Unauthorized' }

        await prisma.comment.create({
            data: {
                content,
                taskId,
                authorId: session.userId
            }
        })
        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        console.error('Error adding comment:', error)
        return { error: 'Failed' }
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
        } else if (newStatus === 'REVIEW' && task.status === 'IN_PROGRESS') {
            updateData.endTime = now
            if (submissionLink) updateData.submissionLink = submissionLink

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

        revalidatePath('/dashboard')
        revalidatePath('/dashboard/reports')

        return { success: true }
    } catch (error) {
        console.error('Update task status error:', error)
        return { error: 'Failed to update task status' }
    }
}

export async function createTask(formData: FormData) {
    // Basic create task implementation
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const department = formData.get('department') as string
    const assigneeId = formData.get('assigneeId') as string
    const createdById = formData.get('createdById') as string // In real app, get from session
    const dueDateStr = formData.get('dueDate') as string

    if (!title || !department || !assigneeId || !createdById || !dueDateStr) {
        return { error: 'Missing required fields' }
    }

    try {
        await prisma.task.create({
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

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        console.error('Create task error:', error)
        return { error: 'Failed to create task' }
    }
}
