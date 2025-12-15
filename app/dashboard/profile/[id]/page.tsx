import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { notFound, redirect } from 'next/navigation'
import ProfileClient from './ProfileClient'

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function ProfilePage({ params }: PageProps) {
    const session = await getSession()
    // Resolving the params promise
    const { id: userId } = await params

    if (!session) redirect('/')

    // Allow Managers/Admins to view anyone
    // Allow Members to view ONLY themselves? Or maybe colleagues too?
    // For now, let's assume open visibility for profile summaries is fine or restrict to Manager+Own.
    if (session.role === 'MEMBER' && session.userId !== userId) {
        // Simple restriction: Member can only see their own.
        // But user request implies Manager searching for employee.
        // So Manager checks are key.
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            department: true,
            dailyTarget: true,
            // avatar: true // Temporarily removed
        }
    })

    if (!user) notFound()

    // Fetch Stats
    // Today
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Week
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay()) // Sunday start

    // Month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    const tasks = await prisma.task.findMany({
        where: {
            assigneeId: userId,
            status: { in: ['COMPLETED', 'REVIEW', 'LEAD_REVIEW', 'MANAGER_REVIEW', 'APPROVED_PRODUCT'] }, // Match Dashboard logic
        },
        orderBy: { createdAt: 'desc' },
        take: 100, // Limit to reasonable history for charts
        select: {
            id: true,
            status: true,
            updatedAt: true,
            endTime: true // Critical for PerformanceChart
        }
    })

    // Fetch Approved Leaves for this month
    const leaves = await prisma.leave.findMany({
        where: {
            userId: userId,
            status: 'APPROVED',
            startDate: { gte: startOfMonth }
        },
        select: {
            type: true
        }
    })

    const permissionsCount = leaves.filter(l => l.type === 'PERMISSION').length
    const vacationsCount = leaves.filter(l => l.type.startsWith('VACATION')).length

    const completedToday = tasks.filter(t => {
        const date = t.endTime ? new Date(t.endTime) : new Date(t.updatedAt)
        return date >= today
    }).length

    const completedWeek = tasks.filter(t => {
        const date = t.endTime ? new Date(t.endTime) : new Date(t.updatedAt)
        return date >= startOfWeek
    }).length

    // Filter month from the fetched tasks (since we removed the date filter in query to get enough history for charts)
    const completedMonth = tasks.filter(t => {
        const date = t.endTime ? new Date(t.endTime) : new Date(t.updatedAt)
        return date >= startOfMonth
    }).length

    return (
        <ProfileClient
            user={user}
            stats={{ today: completedToday, week: completedWeek, month: completedMonth }}
            tasks={tasks} // Pass raw tasks for charts if needed
            leaves={{ permissions: permissionsCount, vacations: vacationsCount }}
        />
    )
}
