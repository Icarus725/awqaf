'use client'

import { User as UserIcon, Mail, Briefcase, Calendar, Trophy, Target } from 'lucide-react'
import PerformanceChart from '@/components/PerformanceChart'
import { useLanguage } from '@/components/LanguageContext'

interface ProfileClientProps {
    user: {
        id: string
        name: string
        email: string
        role: string
        department: string | null
        dailyTarget: number | null
    }
    stats: {
        today: number
        week: number
        month: number
    }
    tasks: any[] // Assuming tasks is an array of any type for now, based on usage
    leaves: { // This 'leaves' prop is separate from stats.leaves, based on the function signature
        permissions: number
        vacations: number
    }
}

export default function ProfileClient({ user, stats, tasks, leaves }: ProfileClientProps) {
    const { t } = useLanguage()
    const dailyTarget = user.dailyTarget || 5

    return (
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
            {/* Header / Identity Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                    <UserIcon className="w-10 h-10" />
                </div>

                <div className="flex-1 text-center md:text-left space-y-2">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
                        <p className="text-slate-500 font-medium">{user.email}</p>
                    </div>

                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium">
                            <Briefcase className="w-4 h-4" />
                            {user.role}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-sm font-medium">
                            <Target className="w-4 h-4" />
                            {user.department?.replace('_', ' ') || t('profile.general')}
                        </span>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100 min-w-[100px]">
                        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">{t('profile.permissions')}</span>
                        <span className="text-2xl font-black text-slate-900">{leaves.permissions}</span>
                        <span className="text-[10px] text-slate-400">{t('profile.thisMonth')}</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100 min-w-[100px]">
                        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">{t('profile.vacations')}</span>
                        <span className="text-2xl font-black text-slate-900">{leaves.vacations}</span>
                        <span className="text-[10px] text-slate-400">{t('profile.thisMonth')}</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100 min-w-[100px]">
                        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">{t('profile.target')}</span>
                        <span className="text-2xl font-black text-slate-900">{dailyTarget}</span>
                        <span className="text-[10px] text-slate-400">{t('profile.tasksPerDay')}</span>
                    </div>
                </div>
            </div>

            {/* Performance Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Calendar className="w-24 h-24 text-blue-600" />
                    </div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{t('profile.today')}</p>
                    <h3 className="text-3xl font-bold text-slate-900">{stats.today} <span className="text-lg text-slate-400 font-normal">/ {dailyTarget}</span></h3>
                    <div className="mt-4 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                            className="bg-blue-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((stats.today / dailyTarget) * 100, 100)}%` }}
                        />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Trophy className="w-24 h-24 text-amber-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{t('profile.thisWeek')}</p>
                    <h3 className="text-3xl font-bold text-slate-900">{stats.week}</h3>
                    <p className="text-emerald-600 text-sm font-medium mt-2 flex items-center gap-1">
                        {t('profile.completedTasks')}
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Target className="w-24 h-24 text-emerald-600" />
                    </div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{t('profile.thisMonth')}</p>
                    <h3 className="text-3xl font-bold text-slate-900">{stats.month}</h3>
                    <p className="text-slate-400 text-sm mt-2">
                        {t('profile.totalPerformance')}
                    </p>
                </div>
            </div>

            {/* Charts Area */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-6">{t('profile.historyTitle')}</h3>
                <div className="h-[300px]">
                    {/* We can reuse the PerformanceChart but we need to pass data correctly. 
                        PerformanceChart calculates its own data from tasks? 
                        Let's check. Yes, it takes tasks.
                    */}
                    <PerformanceChart
                        tasks={tasks}
                        dailyTarget={dailyTarget}
                    />
                </div>
            </div>
        </div>
    )
}
