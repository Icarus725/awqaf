import { prisma } from './lib/prisma'

async function check() {
    const notifications = await prisma.notification.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' }
    })
    console.log(JSON.stringify(notifications, null, 2))
}

check()
