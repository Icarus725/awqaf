'use server'

import { prisma } from '@/lib/prisma'

export async function getCelebrations(since: number) {
    const sinceDate = new Date(since)

    try {
        // Look for notifications with the CELEBRATION marker
        const celebrationNotifications = await prisma.notification.findMany({
            where: {
                message: {
                    startsWith: '🎉CELEBRATION🎉'
                },
                createdAt: {
                    gt: sinceDate
                }
            },
            orderBy: {
                createdAt: 'asc'
            },
            take: 1
        })

        // Map to celebration format
        return celebrationNotifications.map(n => ({
            id: n.id,
            message: n.message.replace('🎉CELEBRATION🎉 ', ''),
            createdAt: n.createdAt
        }))
    } catch (e) {
        console.error("getCelebrations error:", e)
        return []
    }
}

export async function simulateCelebration() {
    const { getSession } = await import('@/lib/auth')
    const session = await getSession()
    if (!session) return { error: 'Not logged in' }

    // Create notification for ALL users as a celebration broadcast
    const allUsers = await prisma.user.findMany({ select: { id: true } })

    for (const u of allUsers) {
        await prisma.notification.create({
            data: {
                userId: u.id,
                message: `🎉CELEBRATION🎉 ${session.name || 'User'} is testing the sky! 🧪`,
                isRead: false
            }
        })
    }

    return { success: true }
}
