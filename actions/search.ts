'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export type SearchResultType = 'TASK' | 'USER' | 'LEAVE'

export interface SearchResult {
    id: string
    type: SearchResultType
    title: string
    subtitle?: string
    url: string
}

export async function searchGlobal(query: string): Promise<SearchResult[]> {
    const session = await getSession()
    if (!session?.userId) return []

    if (!query || query.length < 2) return []

    const cleanQuery = query.toLowerCase()

    // 1. Search Tasks (Title or ID)
    // Filter based on role?
    // Member: Assigned to me
    // Leader: Dept or Assigned
    // Manager: All

    let taskWhere: any = {
        OR: [
            { title: { contains: cleanQuery } },
            // Prisma UUID search might fail if query isn't UUID, skip ID search for partials usually, or handle carefully.
            // Let's stick to title for now to be safe.
        ]
    }

    // Role filtering for tasks to ensure privacy? 
    // For now, let's allow finding any task if you are Manager/Support. 
    // If Member, maybe restrict? 
    // Let's implement basic restriction:
    if (session.role === 'MEMBER') {
        taskWhere.assigneeId = session.userId
    } else if (session.role === 'TEAM_LEADER' && session.department) {
        taskWhere.department = session.department
    }

    const tasksPromise = prisma.task.findMany({
        where: taskWhere,
        take: 5,
        select: { id: true, title: true, status: true, assignee: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }
    })

    // 2. Search Users (Restricted for Members)
    let userResults: SearchResult[] = []

    if (session.role !== 'MEMBER') {
        const users = await prisma.user.findMany({
            where: {
                OR: [
                    { name: { contains: cleanQuery } },
                    { username: { contains: cleanQuery } }
                ]
            },
            take: 3,
            select: { id: true, name: true, role: true, department: true }
        })

        userResults = users.map(u => ({
            id: u.id,
            type: 'USER',
            title: u.name || 'Unknown',
            subtitle: `${u.role.replace('_', ' ')} • ${u.department?.replace('_', ' ') || 'General'}`,
            url: `/dashboard/profile/${u.id}`
        }))
    }

    const [tasks] = await Promise.all([tasksPromise])

    const results: SearchResult[] = []

    // Map Tasks
    tasks.forEach(task => {
        results.push({
            id: task.id,
            type: 'TASK',
            title: task.title,
            subtitle: `${task.status.replace('_', ' ')} • ${task.assignee?.name || 'Unassigned'}`,
            url: `/dashboard?taskId=${task.id}` // We might need a way to open specific task details
        })
    })

    // Map Users
    userResults.forEach(result => {
        results.push(result)
    })

    return results
}
