'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { logActivity } from '@/lib/audit'

// Types
export type LeaveType = 'PERMISSION' | 'VACATION_CASUAL' | 'VACATION_ANNUAL'

interface ApplyLeaveData {
    type: LeaveType
    startDate: string // ISO Date String
    endDate?: string   // ISO Date String (Required for Vacation)
    days?: number      // Required for Vacation
    hours?: number     // Required for Permission
    reason?: string
}

export async function applyLeave(data: ApplyLeaveData) {
    const session = await getSession()
    if (!session?.userId) return { error: 'Unauthorized' }

    try {
        const { type, startDate, endDate, days, hours, reason } = data
        const start = new Date(startDate)
        const end = endDate ? new Date(endDate) : new Date(startDate)

        // VALIDATION LOGIC
        const now = new Date()
        const currentYear = now.getFullYear()
        const currentMonth = now.getMonth() // 0-indexed

        // 1. Permission Validation
        if (type === 'PERMISSION') {
            if (!hours || hours <= 0) return { error: 'Hours are required for permission' }
            if (hours > 4) return { error: 'Maximum permission duration is 4 hours' }

            // Check permissions taken this month
            // We need to fetch ALL permissions for this user this month
            // Prisma doesn't have good date filtering for SQLite? We can filter by range.
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

            const permissionsThisMonth = await prisma.leave.count({
                where: {
                    userId: session.userId,
                    type: 'PERMISSION',
                    status: { not: 'REJECTED' },
                    startDate: {
                        gte: startOfMonth,
                        lte: endOfMonth
                    }
                }
            })

            if (permissionsThisMonth >= 2) {
                return { error: 'You have used your 2 permissions for this month.' }
            }
        }

        // 2. Vacation Validation
        if (type === 'VACATION_CASUAL' || type === 'VACATION_ANNUAL') {
            if (!days || days <= 0) return { error: 'Number of days required' }

            // Limit Check
            const limit = type === 'VACATION_CASUAL' ? 6 : 21

            // Calculate used days this year
            const startOfYear = new Date(currentYear, 0, 1)
            const endOfYear = new Date(currentYear, 11, 31)

            const usedLeaves = await prisma.leave.findMany({
                where: {
                    userId: session.userId,
                    type: type, // Filter by specific type
                    status: { not: 'REJECTED' },
                    startDate: {
                        gte: startOfYear,
                        lte: endOfYear
                    }
                },
                select: { days: true }
            })

            const totalUsed = usedLeaves.reduce((acc, l) => acc + (l.days || 0), 0)

            if (totalUsed + days > limit) {
                return { error: `Insufficient balance. Used: ${totalUsed}/${limit} days.` }
            }
        }

        // CREATE RECORD
        const leave = await prisma.leave.create({
            data: {
                userId: session.userId,
                type,
                startDate: start,
                endDate: end,
                days: days,
                hours: hours,
                reason,
                status: 'PENDING'
            }
        })

        // NOTIFY MANAGER (Find Manager or Admin?)
        // Ideally notify Leader or Manager. For now, create a generic notification for Managers?
        // Or find specific Manager. Let's select all MANAGERS and notify them.
        const managers = await prisma.user.findMany({
            where: { role: { in: ['MANAGER', 'SUPER_ADMIN'] } }
        })

        // Batch create notifications
        // Note: SQLite doesn't support createMany properly for relations sometimes? createMany is supported in recent Prisma.
        // But Notification has relations.
        // Loop is safer for now.
        for (const manager of managers) {
            await prisma.notification.create({
                data: {
                    userId: manager.id,
                    message: `${session.name} requested ${type} for ${type === 'PERMISSION' ? hours + 'h' : days + 'd'}.`,
                    taskId: null // Use link to requests page later?
                }
            })
        }

        await logActivity(
            'LEAVE_APPLIED',
            'LEAVE',
            leave.id,
            `Applied for ${type} (${type === 'PERMISSION' ? hours + 'h' : days + 'd'})`
        )

        revalidatePath('/dashboard/requests')
        return { success: true }

    } catch (error) {
        console.error('Error applying for leave:', error)
        return { error: 'Failed to apply for leave' }
    }
}

export async function approveLeave(requestId: string, approved: boolean, comment?: string) {
    const session = await getSession()
    if (session?.role !== 'MANAGER' && session?.role !== 'SUPER_ADMIN') {
        return { error: 'Unauthorized' }
    }

    try {
        const leave = await prisma.leave.update({
            where: { id: requestId },
            data: {
                status: approved ? 'APPROVED' : 'REJECTED',
                managerComment: comment
            },
            include: { user: true }
        })

        // Custom Notification Message
        let message = ''
        if (approved) {
            message = `Your ${leave.type} request was APPROVED! ${comment ? `"${comment}"` : "Enjoy your time off!"}`
        } else {
            message = `Your ${leave.type} request was DECLINED. ${comment ? `"${comment}"` : "Please contact your manager."}`
        }

        // Use the fun messages user requested if no custom comment?
        if (approved && !comment) {
            message = "Approved! Enjoy your vacation, and don't forget to bring us a little gift! 🎁"
        } else if (!approved && !comment) {
            message = "Request declined. We need you at work right now, please simplify talk with the manager."
        }

        await prisma.notification.create({
            data: {
                userId: leave.userId,
                message: message
            }
        })

        await logActivity(
            approved ? 'LEAVE_APPROVED' : 'LEAVE_REJECTED',
            'LEAVE',
            leave.id,
            `${approved ? 'Approved' : 'Rejected'} ${leave.type} for ${leave.user.name}`
        )

        revalidatePath('/dashboard/requests')
        revalidatePath('/dashboard/leaves')
        return { success: true }

    } catch (error) {
        return { error: 'Failed to update request' }
    }
}

export async function getLeaveStats(userId: string) {
    // Return: { permissionCount, casualUsed, annualUsed }
    // Logic similar to validation
    const now = new Date()
    const currentYear = now.getFullYear()

    // Permissions (Month)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const permissions = await prisma.leave.count({
        where: {
            userId,
            type: 'PERMISSION',
            status: { not: 'REJECTED' },
            startDate: { gte: startOfMonth, lte: endOfMonth }
        }
    })

    // Casual (Year)
    const startOfYear = new Date(currentYear, 0, 1)
    const endOfYear = new Date(currentYear, 11, 31)

    const casualLeaves = await prisma.leave.findMany({
        where: {
            userId,
            type: 'VACATION_CASUAL',
            status: { not: 'REJECTED' },
            startDate: { gte: startOfYear, lte: endOfYear }
        },
        select: { days: true }
    })
    const casualUsed = casualLeaves.reduce((acc, l) => acc + (l.days || 0), 0)

    const annualLeaves = await prisma.leave.findMany({
        where: {
            userId,
            type: 'VACATION_ANNUAL',
            status: { not: 'REJECTED' },
            startDate: { gte: startOfYear, lte: endOfYear }
        },
        select: { days: true }
    })
    const annualUsed = annualLeaves.reduce((acc, l) => acc + (l.days || 0), 0)

    return {
        permissions, // /2
        casualUsed,  // /6
        annualUsed   // /21
    }
}
