import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ApprovedProductsClient from './ApprovedProductsClient'

export default async function ApprovedProductsPage() {
    const session = await getSession()
    if (!session) redirect('/login')

    const tasks = await prisma.task.findMany({
        where: {
            status: 'APPROVED_PRODUCT'
        },
        include: {
            assignee: { select: { name: true } }
        },
        orderBy: { updatedAt: 'desc' }
    })

    return <ApprovedProductsClient tasks={tasks} />
}
