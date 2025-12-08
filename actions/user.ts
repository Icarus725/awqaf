'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function createUser(formData: FormData) {
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const role = formData.get('role') as string
    const department = formData.get('department') as string
    const dailyTarget = parseInt(formData.get('dailyTarget') as string) || 5

    if (!name || !email || !password || !role || !department) {
        return { error: 'All fields are required' }
    }

    try {
        const existing = await prisma.user.findUnique({ where: { email } })
        if (existing) {
            return { error: 'User with this email already exists' }
        }

        await prisma.user.create({
            data: {
                name,
                email,
                password, // In prod, hash this!
                role: role as any,
                department: department as any,
                // dailyTarget, // Re-enable after server restart/schema update
            },
        })

        revalidatePath('/dashboard/users')
        return { success: true }
    } catch (error) {
        console.error('Create user error:', error)
        return { error: 'Failed to create user' }
    }
}
