'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function getNotifications() {
    const session = await getSession()
    if (!session) return { notifications: [], unreadCount: 0 }

    const notifications = await prisma.notification.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: 'desc' },
        take: 20
    })

    const unreadCount = await prisma.notification.count({
        where: {
            userId: session.userId,
            isRead: false
        }
    })

    return { notifications, unreadCount }
}

export async function markAsRead(id: string) {
    const session = await getSession()
    if (!session) return

    await prisma.notification.update({
        where: { id, userId: session.userId },
        data: { isRead: true }
    })
}

// Rename this to clear all (Delete)
// Rename this to clear all (Delete)
export async function clearAllNotifications() {
    const session = await getSession()
    if (!session) return

    console.log('[NOTIFICATIONS] Clearing all for user:', session.userId)

    // Use raw SQL to ensure deletion works even if schema is out of sync
    await prisma.$executeRaw`DELETE FROM Notification WHERE userId = ${session.userId}`
}

// Restore proper mark all as read (Update)
export async function markAllAsRead() {
    const session = await getSession()
    if (!session) return

    console.log('[NOTIFICATIONS] Marking all as read for user:', session.userId)

    // Use raw SQL
    await prisma.$executeRaw`UPDATE Notification SET isRead = true WHERE userId = ${session.userId}`
}
