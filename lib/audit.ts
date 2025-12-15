import { prisma } from './prisma'
import { getSession } from './auth'

export async function logActivity(
    action: string,
    entityType: string,
    entityId: string,
    details?: string
) {
    try {
        const session = await getSession()
        // If no session (e.g. system action?), maybe ignore or handle. 
        // For now, most actions require auth.
        const userId = session?.userId

        if (!userId) {
            console.warn('Attempted to log activity without user session')
            return
        }

        await prisma.auditLog.create({
            data: {
                action,
                entityType,
                entityId,
                details,
                userId
            }
        })
    } catch (error) {
        console.error('Failed to log activity:', error)
        // Silently fail to not disrupt user flow
    }
}
