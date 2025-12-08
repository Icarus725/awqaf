'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getUsers() {
    try {
        const users = await prisma.user.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                username: true,
                email: true,
                role: true,
                department: true,
                password: true, // Included as per explicit user request
                dailyTarget: true,
                createdAt: true,
            }
        })
        return { success: true, data: users }
    } catch (error) {
        console.error('Error fetching users:', error)
        return { error: 'Failed to fetch users' }
    }
}

export async function createUser(data: any) {
    try {
        const { name, username, password, role, department, dailyTarget } = data

        // Check if username already exists
        const existingUser = await prisma.user.findUnique({
            where: { username }
        })

        if (existingUser) {
            return { error: 'Username already exists' }
        }

        await prisma.user.create({
            data: {
                name,
                username,
                email: `${username}@example.com`, // Placeholder email or add field if needed
                password, // Plain text as requested
                role,
                department: department || null,
                dailyTarget: dailyTarget ? parseInt(dailyTarget.toString()) : 5,
            }
        })

        revalidatePath('/dashboard/users')
        return { success: true }
    } catch (error) {
        console.error('Error creating user:', error)
        return { error: 'Failed to create user' }
    }
}

export async function updateUser(id: string, data: any) {
    try {
        const { name, username, password, role, department, dailyTarget } = data

        await prisma.user.update({
            where: { id },
            data: {
                name,
                username,
                password,
                role,
                department: department || null,
                dailyTarget: dailyTarget ? parseInt(dailyTarget.toString()) : 5,
            }
        })

        revalidatePath('/dashboard/users')
        return { success: true }
    } catch (error) {
        console.error('Error updating user:', error)
        return { error: 'Failed to update user' }
    }
}

export async function deleteUser(id: string) {
    try {
        await prisma.user.delete({
            where: { id }
        })

        revalidatePath('/dashboard/users')
        return { success: true }
    } catch (error) {
        console.error('Error deleting user:', error)
        return { error: 'Failed to delete user' }
    }
}
