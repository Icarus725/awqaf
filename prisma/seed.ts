import { config } from 'dotenv'
import { join } from 'path'

config({ path: join(process.cwd(), '.env') })

import { PrismaClient } from '@prisma/client'

const databaseUrl = process.env.DATABASE_URL || 'file:../dev.db'
console.log('Using DATABASE_URL:', databaseUrl)

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: databaseUrl,
        },
    },
})

async function main() {
    // Create users
    const superAdmin = await prisma.user.upsert({
        where: { email: 'admin@awqaf.gov.eg' },
        update: { username: 'admin' },
        create: {
            name: 'System Admin',
            username: 'admin',
            email: 'admin@awqaf.gov.eg',
            password: 'password123',
            role: 'SUPER_ADMIN',
        },
    })

    const manager = await prisma.user.upsert({
        where: { email: 'manager@awqaf.gov.eg' },
        update: { username: 'manager' },
        create: {
            name: 'Ahmed Hassan',
            username: 'manager',
            email: 'manager@awqaf.gov.eg',
            password: 'password123',
            role: 'MANAGER',
        },
    })

    const shariiLeader = await prisma.user.upsert({
        where: { email: 'sharii.leader@awqaf.gov.eg' },
        update: { username: 'sharii.leader' },
        create: {
            name: 'Mohamed Ali',
            username: 'sharii.leader',
            email: 'sharii.leader@awqaf.gov.eg',
            password: 'password123',
            role: 'TEAM_LEADER',
            department: 'SHARII_WRITING',
        },
    })

    const contentLeader = await prisma.user.upsert({
        where: { email: 'content.leader@awqaf.gov.eg' },
        update: { username: 'content.leader' },
        create: {
            name: 'Fatima Ahmed',
            username: 'content.leader',
            email: 'content.leader@awqaf.gov.eg',
            password: 'password123',
            role: 'TEAM_LEADER',
            department: 'CONTENT_WRITING',
        },
    })

    const videoLeader = await prisma.user.upsert({
        where: { email: 'video.leader@awqaf.gov.eg' },
        update: { username: 'video.leader' },
        create: {
            name: 'Omar Khalil',
            username: 'video.leader',
            email: 'video.leader@awqaf.gov.eg',
            password: 'password123',
            role: 'TEAM_LEADER',
            department: 'AI_VIDEO_PRODUCTION',
        },
    })

    const montageLeader = await prisma.user.upsert({
        where: { email: 'montage.leader@awqaf.gov.eg' },
        update: { username: 'montage.leader' },
        create: {
            name: 'Sara Ibrahim',
            username: 'montage.leader',
            email: 'montage.leader@awqaf.gov.eg',
            password: 'password123',
            role: 'TEAM_LEADER',
            department: 'MONTAGE',
        },
    })

    // Create members
    const shariiMember = await prisma.user.upsert({
        where: { email: 'youssef@awqaf.gov.eg' },
        update: { username: 'youssef' },
        create: {
            name: 'Youssef Mahmoud',
            username: 'youssef',
            email: 'youssef@awqaf.gov.eg',
            password: 'password123',
            role: 'MEMBER',
            department: 'SHARII_WRITING',
        },
    })

    const contentMember = await prisma.user.upsert({
        where: { email: 'layla@awqaf.gov.eg' },
        update: { username: 'layla' },
        create: {
            name: 'Layla Samir',
            username: 'layla',
            email: 'layla@awqaf.gov.eg',
            password: 'password123',
            role: 'MEMBER',
            department: 'CONTENT_WRITING',
        },
    })

    const videoMember = await prisma.user.upsert({
        where: { email: 'karim@awqaf.gov.eg' },
        update: { username: 'karim' },
        create: {
            name: 'Karim Nasser',
            username: 'karim',
            email: 'karim@awqaf.gov.eg',
            password: 'password123',
            role: 'MEMBER',
            department: 'AI_VIDEO_PRODUCTION',
        },
    })

    const montageMember = await prisma.user.upsert({
        where: { email: 'nour@awqaf.gov.eg' },
        update: { username: 'nour' },
        create: {
            name: 'Nour Hassan',
            username: 'nour',
            email: 'nour@awqaf.gov.eg',
            password: 'password123',
            role: 'MEMBER',
            department: 'MONTAGE',
        },
    })

    // Create sample tasks
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Only create tasks if none exist to avoid duplicates on re-seed
    const taskCount = await prisma.task.count()
    if (taskCount === 0) {
        await prisma.task.create({
            data: {
                title: 'Write Friday Sermon on Patience',
                description: 'Prepare a comprehensive sermon about patience in Islam',
                status: 'IN_PROGRESS',
                department: 'SHARII_WRITING',
                dueDate: tomorrow,
                assigneeId: shariiMember.id,
                createdById: shariiLeader.id,
            },
        })

        await prisma.task.create({
            data: {
                title: 'Create Social Media Post - Ramadan Tips',
                description: 'Write engaging content for Instagram about Ramadan preparation',
                status: 'PENDING',
                department: 'CONTENT_WRITING',
                dueDate: tomorrow,
                assigneeId: contentMember.id,
                createdById: contentLeader.id,
            },
        })

        const videoTask = await prisma.task.create({
            data: {
                title: 'Generate AI Video - Islamic History',
                description: 'Create a 2-minute AI-generated video about the Golden Age of Islam',
                status: 'REVIEW',
                department: 'AI_VIDEO_PRODUCTION',
                dueDate: today,
                assigneeId: videoMember.id,
                createdById: videoLeader.id,
            },
        })

        const montageTask = await prisma.task.create({
            data: {
                title: 'Edit Friday Sermon Video',
                description: 'Add subtitles and transitions to last week\'s sermon',
                status: 'EDITS_REQUESTED',
                department: 'MONTAGE',
                dueDate: today,
                assigneeId: montageMember.id,
                createdById: montageLeader.id,
            },
        })

        // Create a comment
        await prisma.comment.create({
            data: {
                content: 'Great work! Please add more historical references in the second half.',
                taskId: videoTask.id,
                authorId: videoLeader.id,
            },
        })

        // Create notifications
        await prisma.notification.create({
            data: {
                message: 'Your task "Edit Friday Sermon Video" needs revisions',
                userId: montageMember.id,
                isRead: false,
            },
        })
    }

    console.log('✅ Database seeded successfully!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
