'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function applyLeave(formData: FormData) {
    const userId = formData.get('userId') as string
    const type = formData.get('type') as string
    const startDateStr = formData.get('startDate') as string
    const endDateStr = formData.get('endDate') as string
    const reason = formData.get('reason') as string

    if (!userId || !type || !startDateStr || !endDateStr) {
        return { error: 'Missing required fields' }
    }

    try {
        await prisma.leave.create({
            data: {
                userId,
                type,
                startDate: new Date(startDateStr),
                endDate: new Date(endDateStr),
                reason,
                status: 'PENDING'
            }
        })

        revalidatePath('/dashboard/leaves')
        return { success: true }
    } catch (error) {
        console.error('Apply leave error:', error)
        return { error: 'Failed to apply for leave' }
    }
}

export async function updateLeaveStatus(leaveId: string, status: 'APPROVED' | 'REJECTED') {
    try {
        await prisma.leave.update({
            where: { id: leaveId },
            data: { status }
        })

        revalidatePath('/dashboard/leaves')
        return { success: true }
    } catch (error) {
        console.error('Update leave status error:', error)
        return { error: 'Failed to update leave status' }
    }
}
