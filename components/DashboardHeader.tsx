'use client'

import { LogOut, PartyPopper } from 'lucide-react'
import LanguageToggle from '@/components/LanguageToggle'
import { useLanguage } from '@/components/LanguageContext'
import { useState } from 'react'
import { toggleCelebrationPreference } from '@/actions/users'

interface DashboardHeaderProps {
    initialShowCelebrations?: boolean
}

export default function DashboardHeader({ initialShowCelebrations = true }: DashboardHeaderProps) {
    const { t } = useLanguage()
    const [showCelebrations, setShowCelebrations] = useState(initialShowCelebrations)
    const [isPending, setIsPending] = useState(false)

    const handleSignOut = async () => {
        const { signOut } = await import('@/actions/auth')
        await signOut()
    }

    const handleToggleCelebration = async () => {
        setIsPending(true)
        const newState = !showCelebrations
        const res = await toggleCelebrationPreference(newState)
        if (res.success) {
            setShowCelebrations(newState)
        }
        setIsPending(false)
    }

    return (
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-end gap-4 px-6 lg:px-8">
            <button
                onClick={handleToggleCelebration}
                disabled={isPending}
                className={`flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-full transition-all border ${showCelebrations
                        ? 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                    }`}
                title="Toggle Celebration Popups"
            >
                <PartyPopper size={16} className={showCelebrations ? "animate-pulse" : "opacity-50"} />
                {t('header.celebrations')}
                <div className={`w-8 h-4 rounded-full relative transition-colors ${showCelebrations ? 'bg-purple-400' : 'bg-slate-300'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform shadow-sm ${showCelebrations ? 'left-4.5 translate-x-3.5' : 'left-0.5'}`} />
                </div>
            </button>

            <div className="h-6 w-px bg-slate-200" />

            <LanguageToggle />
            <button
                onClick={handleSignOut}
                className="flex items-center gap-2 text-slate-600 hover:text-red-600 transition-colors text-sm font-medium"
            >
                <LogOut size={18} />
                {t('header.signOut')}
            </button>
        </header>
    )
}
