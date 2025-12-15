import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🗑️  Starting data cleanup...')

    // 1. Delete Notifications (often related to tasks/activity)
    const deletedNotifications = await prisma.notification.deleteMany({})
    console.log(`✅ Deleted ${deletedNotifications.count} notifications.`)

    // 2. Delete Audit Logs (history of testing actions)
    const deletedAuditLogs = await prisma.auditLog.deleteMany({})
    console.log(`✅ Deleted ${deletedAuditLogs.count} audit logs.`)

    // 3. Delete Comments (although cascading from Task usually handles this, explicit is safe)
    const deletedComments = await prisma.comment.deleteMany({})
    console.log(`✅ Deleted ${deletedComments.count} comments.`)

    // 4. Delete Tasks (This is the main request)
    const deletedTasks = await prisma.task.deleteMany({})
    console.log(`✅ Deleted ${deletedTasks.count} tasks.`)

    // 5. Delete Leaves (assuming these were also test requests)
    const deletedLeaves = await prisma.leave.deleteMany({})
    console.log(`✅ Deleted ${deletedLeaves.count} leave requests.`)

    // 6. Delete Celebrations
    const deletedCelebrations = await prisma.celebration.deleteMany({})
    console.log(`✅ Deleted ${deletedCelebrations.count} celebrations.`)

    console.log('✨ System cleanup complete! Users have been preserved.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
