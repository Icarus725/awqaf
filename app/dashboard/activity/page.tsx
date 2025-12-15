import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import ActivityClient from './ActivityClient'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function ActivityPage() {
    const session = await getSession()

    // Protect Route: Only Manager/Admin
    if (!session || (session.role !== 'MANAGER' && session.role !== 'SUPER_ADMIN')) {
        redirect('/dashboard')
    }

    const logs = await prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100, // Limit to recent 100
        include: {
            user: { select: { name: true, role: true } }
        }
    })

    return <ActivityClient logs={logs} />
}
