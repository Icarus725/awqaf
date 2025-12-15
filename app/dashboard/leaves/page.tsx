import { getSession } from '@/lib/auth'
import { getLeaveStats } from '@/actions/leave'
import LeaveClient from './LeaveClient'

export default async function LeavesPage() {
    const session = await getSession()
    if (!session?.userId) return null

    const stats = await getLeaveStats(session.userId)

    return (
        <LeaveClient
            userName={session.name}
            stats={stats}
        />
    )
}
