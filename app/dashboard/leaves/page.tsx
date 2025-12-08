import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Calendar, CheckCircle2, XCircle, Clock, Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import LeaveClient from './LeaveClient'

export default async function LeavesPage() {
    const session = await getSession()
    if (!session) redirect('/')

    // Fetch leaves based on role
    let leaves
    if (session.role === 'MEMBER') {
        leaves = await prisma.leave.findMany({
            where: { userId: session.userId },
            orderBy: { createdAt: 'desc' },
            include: { user: true }
        })
    } else {
        // Managers see all (or filtered by department in real app)
        leaves = await prisma.leave.findMany({
            orderBy: { createdAt: 'desc' },
            include: { user: true }
        })
    }

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
                    <p className="text-slate-500">Track and manage time off requests</p>
                </div>
            </div>

            <LeaveClient
                userRole={session.role}
                userId={session.userId}
                initialLeaves={leaves}
            />
        </div>
    )
}
