import { prisma } from '@/lib/prisma'
import AnalyticsClient from './AnalyticsClient'

export const dynamic = 'force-dynamic'

export default async function AnalyticsPage(props: { searchParams: Promise<{ department?: string }> }) {
    const searchParams = await props.searchParams
    const department = searchParams?.department === 'ALL' ? undefined : searchParams?.department

    // 1. Fetch Users (Members) - Filter by Dept if provided
    const members = await prisma.user.findMany({
        where: {
            role: 'MEMBER',
            ...(department ? { department } : {})
        },
        select: { id: true, name: true, department: true }
    })

    // 2. Fetch Tasks - Filter by Dept if provided
    const tasks = await prisma.task.findMany({
        where: {
            ...(department ? { department } : {})
        },
        select: {
            id: true,
            title: true, // For detailed report
            status: true,
            assigneeId: true,
            assignee: { select: { name: true } }, // Crucial for client-side matching
            createdAt: true, // For filter
            updatedAt: true,
            endTime: true,
            // submissionLink: true, // Temporarily disabled due to Prisma Client sync issue
            // description: true      // Temporarily disabled due to Prisma Client sync issue
        }
    })

    // 3. Process Data
    const totalTasks = tasks.length
    const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length
    const pendingReview = tasks.filter(t => t.status === 'REVIEW').length

    // Task Distribution for Pie Chart
    const statusCounts = tasks.reduce((acc: any, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1
        return acc
    }, {})

    const taskDistribution = [
        { name: 'Completed', value: statusCounts['COMPLETED'] || 0 },
        { name: 'In Progress', value: statusCounts['IN_PROGRESS'] || 0 },
        { name: 'Review', value: statusCounts['REVIEW'] || 0 },
        { name: 'Pending', value: statusCounts['PENDING'] || 0 },
    ].filter(d => d.value > 0)

    // Weekly Performance (Last 7 days)
    // Weekly Performance (Last 7 Working Days - Excluding Fri/Sat)
    const lastWorkingDays = []
    let daysLookback = 0
    while (lastWorkingDays.length < 7 && daysLookback < 20) {
        const d = new Date()
        d.setDate(d.getDate() - daysLookback)
        const dayNum = d.getDay() // 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat

        // Exclude Friday (5) and Saturday (6)
        if (dayNum !== 5 && dayNum !== 6) {
            lastWorkingDays.push(d.toDateString())
        }
        daysLookback++
    }
    const chartDates = lastWorkingDays.reverse()

    const weeklyPerformance = chartDates.map(dateStr => {
        const dayTasks = tasks.filter(t => new Date(t.createdAt).toDateString() === dateStr)
        const completed = dayTasks.filter(t => t.status === 'COMPLETED').length
        const pending = dayTasks.filter(t => t.status !== 'COMPLETED').length

        const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' })
        return { name: dayName, completed, pending }
    })

    // Member Performance
    const memberPerformance = members.map(member => {
        const memberTasks = tasks.filter(t => t.assigneeId === member.id)

        const todayStr = new Date().toDateString()
        const tasksToday = memberTasks.filter(t =>
            t.status === 'COMPLETED' &&
            t.endTime &&
            new Date(t.endTime).toDateString() === todayStr
        ).length

        // Simple "Week" calculation (tasks completed in last 7 days)
        // A better "Week" would be "This week starting Sunday" but sliding window is okay for now
        const oneWeekAgo = new Date()
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

        const tasksWeek = memberTasks.filter(t =>
            t.status === 'COMPLETED' &&
            t.endTime &&
            new Date(t.endTime) >= oneWeekAgo
        ).length

        return {
            name: member.name,
            dailyTarget: 5, // Default if not set (Schema lock workaround)
            tasksToday,
            tasksWeek,
            totalTasks: memberTasks.length
        }
    })

    // Find Best Employee (Most tasks this week)
    const bestEmployee = memberPerformance.reduce((prev, current) =>
        (prev.tasksWeek > current.tasksWeek) ? prev : current
        , { name: 'None', tasksWeek: 0, tasksToday: 0 })

    return (
        <AnalyticsClient
            stats={{
                totalTasks,
                completedTasks,
                pendingReview,
                bestEmployee: { name: bestEmployee.name, tasks: bestEmployee.tasksWeek }
            }}
            weeklyPerformance={weeklyPerformance}
            memberPerformance={memberPerformance}
            taskDistribution={taskDistribution}
            tasks={tasks} // Pass full task list for drill-down
            currentDepartment={department || 'ALL'}
        />
    )
}
