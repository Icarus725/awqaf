'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Users,
    FileText,
    BarChart3,
    Menu,
    X,
    Video,
    CheckCircle2,
    Activity,
    CalendarDays
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNotifications } from '@/components/NotificationContext'
import { useLanguage } from '@/components/LanguageContext'

interface SidebarProps {
    userRole: string
    department?: string | null
}

export default function Sidebar({ userRole, department }: SidebarProps) {
    const pathname = usePathname()
    const [isOpen, setIsOpen] = useState(false)
    const { unreadCount } = useNotifications()
    const { t } = useLanguage()

    // Base links
    const links = [
        { href: '/dashboard', label: t('sidebar.myTasks'), icon: LayoutDashboard },
        { href: '/dashboard/reports', label: t('sidebar.myReports'), icon: FileText },
    ]

    // Leaves for Non-Managers
    if (userRole === 'MEMBER' || userRole === 'TEAM_LEADER') {
        links.push({ href: '/dashboard/leaves', label: t('sidebar.leaves'), icon: CalendarDays })
    }

    // Role-based links
    if (userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') {
        links.push({ href: '/dashboard/analytics', label: t('sidebar.analytics'), icon: BarChart3 })
        links.push({ href: '/dashboard/activity', label: t('sidebar.activityLog'), icon: Activity })
        links.push({ href: '/dashboard/requests', label: t('sidebar.requests'), icon: CheckCircle2 })
        links.push({ href: '/dashboard/users', label: t('sidebar.manageUsers'), icon: Users })
    }

    // Advanced Workflow Links
    if (userRole === 'MANAGER' || userRole === 'SUPER_ADMIN' || userRole === 'TEAM_LEADER') {
        links.push({ href: '/dashboard/finished-videos', label: t('sidebar.finishedVideos'), icon: Video })
        links.push({ href: '/dashboard/approved-products', label: t('sidebar.approvedProducts'), icon: CheckCircle2 })
    }

    const toggleSidebar = () => setIsOpen(!isOpen)

    return (
        <>
            <button
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded-md"
                onClick={toggleSidebar}
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div className={cn(
                "fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-auto flex flex-col",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Header */}
                <div className="h-16 flex items-center px-6 border-b border-slate-800">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold mr-3">
                        A
                    </div>
                    <span className="font-bold text-white text-lg">Awqaf AI</span>
                </div>

                {/* Links */}
                <nav className="flex-1 py-6 px-3 space-y-1">
                    {links.map((link) => {
                        const Icon = link.icon
                        const isActive = pathname === link.href
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                                        : "hover:bg-slate-800 hover:text-white"
                                )}
                            >
                                <Icon size={18} />
                                {link.label}
                                {link.href === '/dashboard' && unreadCount > 0 && (
                                    <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                        {unreadCount}
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-slate-800">
                    <div className="mb-4 px-2">
                        <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider mb-2">{t('sidebar.department')}</p>
                        <div className="flex items-center gap-2 text-slate-300 text-sm">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            {department ? department.replace(/_/g, ' ') : t('sidebar.general')}
                        </div>
                    </div>
                </div>
            </div>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </>
    )
}
