import { getSession } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'
import { redirect } from 'next/navigation'
import GlobalSearch from '@/components/GlobalSearch'
import { NotificationProvider } from '@/components/NotificationContext'
import { LanguageProvider } from '@/components/LanguageContext'
import CelebrationOverlay from '@/components/CelebrationOverlay'
import DashboardHeader from '@/components/DashboardHeader'
import { prisma } from '@/lib/prisma'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await getSession()
    if (!session) {
        redirect('/')
    }

    let showCelebrations = true
    try {
        // Fetch user preference using raw query (bypass potential type issues if schema gen failed)
        const userPrefResults = await prisma.$queryRaw<{ showCelebrations: number }[]>`SELECT showCelebrations FROM User WHERE id = ${session.userId}`
        if (userPrefResults && userPrefResults.length > 0) {
            // SQLite returns 1/0 for boolean. undefined/null fallback to true (default) is handled if check fails
            // If the column exists but is null, we assume true or false? Default in schema is true.
            const val = userPrefResults[0].showCelebrations
            showCelebrations = val === 1 || val === null // Assuming null implies default which is true? 
            // Actually if db push happened, it should be 1. 
            // If no column, this query throws, caught below.
            if (val !== null && val !== undefined) {
                showCelebrations = Boolean(val)
            }
        }
    } catch (e) {
        console.error("Failed to fetch user preference (likely schema mismatch or lock)", e)
        // Default to true
    }

    return (
        <LanguageProvider>
            <NotificationProvider>
                <div className="flex min-h-screen bg-slate-50">
                    <GlobalSearch />
                    <CelebrationOverlay />
                    <Sidebar userRole={session.role} department={session.department} />
                    <div className="flex-1 flex flex-col min-w-0">
                        <DashboardHeader initialShowCelebrations={showCelebrations} />
                        <main className="flex-1 overflow-auto">
                            {children}
                        </main>
                    </div>
                </div>
            </NotificationProvider>
        </LanguageProvider>
    )
}
