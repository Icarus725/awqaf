import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function check() {
    try {
        const notifications = await prisma.notification.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' }
        })
        console.log(JSON.stringify(notifications, null, 2))
    } catch (e) {
        console.error(e)
    } finally {
        await prisma.$disconnect()
    }
}

check()
