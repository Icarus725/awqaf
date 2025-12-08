import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import ReportsClient from './ReportsClient'

export default async function ReportsPage() {
    const session = await getSession()

    // Fetch completed/started tasks for the user
    // In real app, filter by period (weekly/monthly)
    const tasks = await prisma.task.findMany({
        where: {
            assigneeId: session?.userId,
            status: { in: ['COMPLETED', 'REVIEW', 'EDITS_REQUESTED'] }
        },
        orderBy: { updatedAt: 'desc' }
    })

    const totalTasks = tasks.length
    const acceptedTasks = tasks.filter(t => t.status === 'COMPLETED').length
    const editsRequired = tasks.filter(t => t.status === 'EDITS_REQUESTED').length
    const acceptanceRate = totalTasks > 0 ? Math.round((acceptedTasks / totalTasks) * 100) : 0

    return (
        <ReportsClient
            reportData={tasks}
            totalTasks={totalTasks}
            acceptedTasks={acceptedTasks}
            editsRequired={editsRequired}
            acceptanceRate={acceptanceRate}
            userName={session?.name || 'User'}
        />
    )
}
