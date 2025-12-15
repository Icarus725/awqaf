'use client'

import { Flame, Trophy, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import { useLanguage } from '@/components/LanguageContext'

interface PerformanceChartProps {
    tasks: any[]
    dailyTarget: number
}

export default function PerformanceChart({ tasks, dailyTarget }: PerformanceChartProps) {
    const today = new Date()
    const { t, language } = useLanguage()

    // Calculate last 7 WORKING days stats (Excluding Fri/Sat)
    const stats = useMemo(() => {
        const days = []
        let daysLookback = 0

        // Loop until we have 7 valid days or hit a safety limit (20 days)
        while (days.length < 7 && daysLookback < 20) {
            const date = new Date(today)
            date.setDate(date.getDate() - daysLookback)
            const dayNum = date.getDay()

            // Skip Friday (5) and Saturday (6)
            if (dayNum !== 5 && dayNum !== 6) {
                const dateStr = date.toDateString() // "Mon Dec 10 2025"

                // Count completed/submitted tasks
                const doneStatuses = ['COMPLETED', 'REVIEW', 'LEAD_REVIEW', 'MANAGER_REVIEW', 'APPROVED_PRODUCT']

                const count = tasks.filter((t: any) => {
                    if (!doneStatuses.includes(t.status)) return false
                    const completionDate = t.endTime ? new Date(t.endTime) : new Date(t.updatedAt)
                    return completionDate.toDateString() === dateStr
                }).length

                days.push({
                    dayName: date.toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' }), // "Mon"
                    fullDate: dateStr,
                    count,
                    isToday: daysLookback === 0, // correctly identifies today if today is not a weekend. If today is Fri, this loop skips it, so "Today" might not appear, which is correct for a "Working Days" chart? 
                    // Wait, if today is Friday, and we skip it, the chart shows Thursday as the last bar.
                    // Ideally, if I am checking the dashboard ON Friday, I might want to see Friday? 
                    // User said "they're not included in tasks or reports". So presumably Fri/Sat should never appear on the chart.
                    metTarget: count >= dailyTarget,
                    overachieved: count > dailyTarget
                })
            }
            daysLookback++
        }
        return days.reverse() // Sort Oldest -> Newest
    }, [tasks, dailyTarget, language])

    // Calculate Streak (consecutive days hitting target, working backwards from today)
    const currentStreak = useMemo(() => {
        let streak = 0
        // Check today first. If today is met, counting starts. 
        // If today not met yet (morning), maybe check yesterday? 
        // Logic: Streak breaks if a day passed without hitting target.
        // Let's count backwards from YESTERDAY. If today is met, add +1.

        // Actually, simple streak: consecutive days in history.
        // We iterate backwards from index 6 (Today)
        for (let i = 6; i >= 0; i--) {
            if (stats[i].metTarget) {
                streak++
            } else {
                // If it's TODAY and not met yet, don't break streak if yesterday was met?
                // Standard game logic: Streak is "Active".
                if (stats[i].isToday) continue
                break
            }
        }
        return streak
    }, [stats])

    const totalCompletedInWeek = stats.reduce((acc, day) => acc + day.count, 0)
    const efficiency = dailyTarget > 0 ? Math.round((totalCompletedInWeek / (dailyTarget * 7)) * 100) : 0

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        {t('performance.title')}
                        {currentStreak >= 3 && (
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-600 rounded-full text-xs font-bold flex items-center gap-1">
                                <Flame className="w-3 h-3 fill-orange-500" />
                                {currentStreak} {t('performance.streak')}
                            </span>
                        )}
                    </h3>
                    <p className="text-sm text-slate-500">{t('performance.subtitle')}</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-slate-900">{totalCompletedInWeek}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">{t('performance.tasksDone')}</p>
                </div>
            </div>

            {/* Chart */}
            <div className="flex items-end justify-between h-32 gap-2 mb-4">
                {stats.map((day, index) => {
                    // Simple Percentage for CSS height:
                    // If target is 5. Max height represents say 8 tasks.
                    const maxScale = Math.max(dailyTarget * 1.5, 1)
                    const cssHeight = Math.min((day.count / maxScale) * 100, 100)

                    return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2 group relative">
                            {/* Tooltip */}
                            <div className="opacity-0 group-hover:opacity-100 absolute -top-10 bg-slate-800 text-white text-xs py-1 px-2 rounded transition-opacity whitespace-nowrap z-10">
                                {day.count} / {dailyTarget} {t('performance.tooltip')}
                            </div>

                            <div className="w-full bg-slate-100 rounded-t-lg relative h-full flex items-end overflow-hidden group-hover:bg-slate-200 transition-colors">
                                <div
                                    className={`w-full transition-all duration-500 rounded-t-lg relative flex items-start justify-center pt-2
                                        ${day.overachieved ? 'bg-gradient-to-t from-amber-400 to-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.5)]' :
                                            day.metTarget ? 'bg-gradient-to-t from-emerald-500 to-emerald-400' :
                                                'bg-slate-300'}
                                    `}
                                    style={{ height: `${cssHeight}%` }}
                                >
                                    {day.overachieved && (
                                        <TrendingUp className="w-3 h-3 text-amber-700 opacity-75 absolute top-1" />
                                    )}
                                </div>
                                {/* Target Line */}
                                <div
                                    className={`absolute w-full border-t border-dashed border-slate-400 opacity-30 pointer-events-none`}
                                    style={{ bottom: `${(dailyTarget / maxScale) * 100}%` }}
                                />
                            </div>
                            <span className={`text-xs font-semibold ${day.isToday ? 'text-slate-900' : 'text-slate-400'}`}>
                                {day.dayName}
                            </span>
                        </div>
                    )
                })}
            </div>

            {/* Motivation */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3">
                <div className={`p-2 rounded-full ${efficiency >= 100 ? 'bg-amber-100' : 'bg-slate-100'}`}>
                    <Trophy className={`w-4 h-4 ${efficiency >= 100 ? 'text-amber-600' : 'text-slate-400'}`} />
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-700">
                        {efficiency >= 100 ? t('performance.motivation.crushing') :
                            efficiency >= 80 ? t('performance.motivation.great') :
                                t('performance.motivation.good')}
                    </p>
                </div>
            </div>

            {/* Background Decor */}
            <div className="absolute top-0 right-0 p-32 bg-blue-50 rounded-full blur-3xl opacity-20 -mr-16 -mt-16 pointer-events-none"></div>
        </div>
    )
}
