import { getSession } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'
import { redirect } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { signOut } from '@/actions/auth'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await getSession()
    if (!session) {
        redirect('/')
    }

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar userRole={session.role} department={session.department} />
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-6 lg:px-8">
                    <form action={async () => {
                        'use server'
                        await signOut()
                    }}>
                        <button className="flex items-center gap-2 text-slate-600 hover:text-red-600 transition-colors text-sm font-medium">
                            <LogOut size={18} />
                            Sign Out
                        </button>
                    </form>
                </header>
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}
