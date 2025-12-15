import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import DashboardClient from './DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
    const session = await getSession()

    // Fetch tasks based on role
    // If Admin/Manager -> Fetch all (or department specific)
    // If Member -> Fetch assigned

    let whereClause: any = {}

    if (session?.role === 'MEMBER') {
        whereClause = { assigneeId: session.userId }
    } else if (session?.role === 'TEAM_LEADER' && session?.department) {
        whereClause = {
            OR: [
                { department: session.department },
                { assigneeId: session.userId }
            ]
        }
    }
    // Manager/Admin sees all by default, or could filter by department if needed

    const tasks = await prisma.task.findMany({
        where: whereClause,
        include: {
            assignee: { select: { name: true } },
            createdBy: { select: { name: true } }, // Fetch assigner name

            comments: {
                include: {
                    author: { select: { name: true } }
                },
                orderBy: { createdAt: 'desc' }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    const notifications = await prisma.notification.findMany({
        where: { userId: session?.userId },
        orderBy: { createdAt: 'desc' },
        take: 10
    })

    // Fetch users for the create task dropdown (needed for managers/leaders)
    let assignableRoles: string[] = []
    let userWhereClause: any = {}

    if (session?.role === 'SUPER_ADMIN' || session?.role === 'MANAGER') {
        assignableRoles = ['TEAM_LEADER', 'MEMBER']
        userWhereClause = { role: { in: assignableRoles } }
    } else if (session?.role === 'TEAM_LEADER') {
        assignableRoles = ['MEMBER']
        userWhereClause = {
            role: { in: assignableRoles },
            department: session.department // Only members of their department
        }
    }

    const users = await prisma.user.findMany({
        where: userWhereClause,
        select: { id: true, name: true, role: true, department: true },
        orderBy: { name: 'asc' }
    })

    // Fetch current user details for dailyTarget and Name
    let currentDailyTarget = 5
    let currentUserName = session?.name || 'User' // Fallback

    if (session?.userId) {
        const currentUser = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { dailyTarget: true, name: true }
        })
        if (currentUser) {
            if (currentUser.dailyTarget) currentDailyTarget = currentUser.dailyTarget
            if (currentUser.name) currentUserName = currentUser.name
        }
    }

    return (
        <DashboardClient
            initialTasks={tasks}
            notifications={notifications}
            userRole={session?.role || 'MEMBER'}
            userDepartment={session?.department}
            users={users}
            dailyTarget={currentDailyTarget}
            userName={currentUserName}
        />
    )
}
