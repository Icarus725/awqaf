import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import RequestsClient from './RequestsClient'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function RequestsPage() {
    const session = await getSession()

    // Only Managers/Admins
    if (!session || (session.role !== 'MANAGER' && session.role !== 'SUPER_ADMIN')) {
        redirect('/dashboard')
    }

    // Fetch ALL pending leaves
    const pendingRequests = await prisma.leave.findMany({
        where: {
            status: 'PENDING'
        },
        include: {
            user: {
                select: {
                    name: true,
                    department: true,
                    role: true
                }
            }
        },
        orderBy: {
            createdAt: 'asc' // Oldest first
        }
    })

    return <RequestsClient requests={pendingRequests} />
}
