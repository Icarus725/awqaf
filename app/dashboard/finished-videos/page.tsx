import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import FinishedVideosClient from './FinishedVideosClient'

export default async function FinishedVideosPage() {
    const session = await getSession()
    if (!session) redirect('/login')

    // AI Lead sees tasks in LEAD_REVIEW
    // Manager sees tasks in MANAGER_REVIEW
    // Anyone else? Maybe just restrict for now.

    // We fetch tasks that are in the pipeline
    // Status: LEAD_REVIEW, MANAGER_REVIEW
    // Department: MONTAGE (as per request "finished video from montage")

    const tasks = await prisma.task.findMany({
        where: {
            department: { in: ['MONTAGE', 'AI_VIDEO_PRODUCTION'] },
            status: { in: ['LEAD_REVIEW', 'MANAGER_REVIEW'] }
        },
        include: {
            assignee: { select: { name: true } },
            createdBy: { select: { name: true } },
            comments: {
                include: { author: { select: { name: true } } },
                orderBy: { createdAt: 'desc' }
            }
        },
        orderBy: { updatedAt: 'desc' }
    })

    return (
        <FinishedVideosClient
            initialTasks={tasks}
            userRole={session.role}
            userId={session.userId}
        />
    )
}
