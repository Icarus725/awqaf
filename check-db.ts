import { prisma } from './lib/prisma'

async function main() {
    try {
        console.log('Connecting to DB...')
        const users = await prisma.user.findMany()
        console.log('Users found:', users.length)
        if (users.length > 0) {
            console.log('First user:', users[0].email)
        } else {
            console.log('No users found in database.')
        }

        const manager = await prisma.user.findUnique({
            where: { email: 'manager@awqaf.gov.eg' }
        })
        console.log('Manager found:', manager ? 'YES' : 'NO')

    } catch (e) {
        console.error('DB Error:', e)
    }
}

main()
