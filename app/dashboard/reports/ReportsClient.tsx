'use client'

import { useState, useMemo } from 'react'
import { FileText, Download, Filter, CheckCircle2, XCircle, Clock, Target, Calendar } from 'lucide-react'
import { useLanguage } from '@/components/LanguageContext'

export default function ReportsClient({ reportData, userName, dailyTarget }: any) {
    const { t, language } = useLanguage()
    const [period, setPeriod] = useState('daily') // Default to daily as requested? Or keep weekly? User asked for daily tab.

    // Filter Data Logic
    const filteredData = useMemo(() => {
        const now = new Date()
        const todayStr = now.toDateString()

        return reportData.filter((task: any) => {
            const date = new Date(task.endTime || task.updatedAt)

            if (period === 'daily') {
                return date.toDateString() === todayStr
            } else if (period === 'weekly') {
                const oneWeekAgo = new Date(now)
                oneWeekAgo.setDate(now.getDate() - 7)
                return date >= oneWeekAgo
            } else if (period === 'monthly') {
                const oneMonthAgo = new Date(now)
                oneMonthAgo.setMonth(now.getMonth() - 1)
                return date >= oneMonthAgo
            }
            return true
        })
    }, [reportData, period])

    // Recalculate Stats based on Filtered Data
    const stats = useMemo(() => {
        // Define what counts as "Finished/Submitted"
        const doneStatuses = ['COMPLETED', 'REVIEW', 'LEAD_REVIEW', 'MANAGER_REVIEW', 'APPROVED_PRODUCT']

        const total = filteredData.filter((t: any) => doneStatuses.includes(t.status)).length
        const accepted = filteredData.filter((t: any) => t.status === 'COMPLETED' || t.status === 'APPROVED_PRODUCT').length
        const edits = filteredData.filter((t: any) => t.status === 'EDITS_REQUESTED').length
        const rate = total > 0 ? Math.round((accepted / total) * 100) : 0
        return { total, accepted, edits, rate }
    }, [filteredData])

    const getPeriodText = () => {
        const locale = language === 'ar' ? 'ar-EG' : 'en-US'
        if (period === 'daily') return `${t('analytics.range.daily')} (${new Date().toLocaleDateString(locale)})`
        const end = new Date()
        const start = new Date()
        if (period === 'weekly') start.setDate(end.getDate() - 7)
        else start.setMonth(end.getMonth() - 1)
        return `${start.toLocaleDateString(locale)} - ${end.toLocaleDateString(locale)}`
    }

    const handleExport = () => {
        window.print()
    }

    const getStatusTranslation = (status: string) => {
        switch (status) {
            case 'COMPLETED': return t('task.completed')
            case 'REVIEW': return t('task.review')
            case 'LEAD_REVIEW': return t('task.review')
            case 'MANAGER_REVIEW': return t('task.review')
            case 'APPROVED_PRODUCT': return t('task.finalApprove') // Or similar
            case 'EDITS_REQUESTED': return t('task.editsRequested')
            default: return status.replace('_', ' ')
        }
    }

    return (
        <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8 print:p-0 print:max-w-none">
            <style jsx global>{`
                @media print {
                    @page { margin: 20px; }
                    body { -webkit-print-color-adjust: exact; }
                    nav, aside, button { display: none !important; }
                    main { width: 100% !important; margin: 0 !important; padding: 0 !important; }
                }
            `}</style>

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{t('reports.title')}</h1>
                    <p className="text-slate-600 font-medium mt-1">{userName}</p>
                    <p className="text-slate-500 text-sm">{getPeriodText()}</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium"
                >
                    <Download className="w-4 h-4" />
                    {t('reports.exportPdf')}
                </button>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-slate-200 w-fit">
                <button
                    onClick={() => setPeriod('daily')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${period === 'daily' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
                >
                    {t('analytics.range.daily')}
                </button>
                <button
                    onClick={() => setPeriod('weekly')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${period === 'weekly' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
                >
                    {t('analytics.range.weekly')}
                </button>
                <button
                    onClick={() => setPeriod('monthly')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${period === 'monthly' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
                >
                    {t('analytics.range.monthly')}
                </button>
            </div>

            {/* Daily Target Special Card */}
            {period === 'daily' && (
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 text-white shadow-lg flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-2 text-slate-300">
                            <Target className="w-5 h-5" />
                            <span className="font-medium">{t('reports.dailyGoal')}</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-bold">{stats.total}</span>
                            <span className="text-xl text-slate-400">/ {dailyTarget} {t('reports.tasksSuffix')}</span>
                        </div>
                        <div className="mt-4 w-64 bg-slate-700/50 rounded-full h-2">
                            <div
                                className={`h-2 rounded-full ${stats.total >= dailyTarget ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]' : 'bg-blue-400'}`}
                                style={{ width: `${Math.min((stats.total / dailyTarget) * 100, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                    <div className="text-right">
                        {stats.total >= dailyTarget ? (
                            <div className="bg-emerald-500/20 border border-emerald-500/30 px-4 py-2 rounded-lg backdrop-blur-sm">
                                <p className="text-emerald-300 font-bold flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5" />
                                    {t('reports.targetMet')}
                                </p>
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm">{t('reports.keepGoing')} ({dailyTarget - stats.total})</p>
                        )}
                    </div>
                </div>
            )}

            {/* Summary Cards (Dynamic) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-300">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <FileText className="w-4 h-4" />
                        {/* Translate period dynamically */}
                        <span className="text-sm font-medium">{t('reports.finished')} ({t(`analytics.range.${period}`)})</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-300">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium">{t('reports.accepted')}</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <p className="text-3xl font-bold text-slate-900">{stats.accepted}</p>
                        <span className="text-sm text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
                            {stats.rate}% {t('reports.rate')}
                        </span>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-300">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <XCircle className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-medium">{t('reports.editsNeeded')}</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{stats.edits}</p>
                </div>
            </div>

            {/* Detailed Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden print:border-slate-300">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between print:bg-white print:border-b-2">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        {t('reports.taskLog')}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <span className="bg-white border px-2 py-0.5 rounded text-xs">{filteredData.length} {t('reports.records')}</span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    {filteredData.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            {t('reports.noTasks')}
                        </div>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 print:bg-white print:border-b-2">
                                <tr>
                                    <th className="px-6 py-3">{t('reports.table.title')}</th>
                                    <th className="px-6 py-3">{t('reports.table.date')}</th>
                                    <th className="px-6 py-3">{t('reports.table.status')}</th>
                                    <th className="px-6 py-3">{t('reports.table.duration')}</th>
                                    <th className="px-6 py-3">{t('reports.table.link')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 print:divide-slate-200">
                                {filteredData.map((task: any) => (
                                    <tr key={task.id} className="hover:bg-slate-50/50 transition-colors print:break-inside-avoid">
                                        <td className="px-6 py-4 font-medium text-slate-900">{task.title}</td>
                                        <td className="px-6 py-4 text-slate-500">{new Date(task.endTime || task.updatedAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${task.status === 'COMPLETED'
                                                ? 'bg-green-50 text-green-700 border-green-200 print:border-slate-300'
                                                : 'bg-amber-50 text-amber-700 border-amber-200 print:border-slate-300'
                                                }`}>
                                                {task.status === 'COMPLETED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                {getStatusTranslation(task.status)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 truncate max-w-xs">{task.duration ? `${Math.floor(task.duration / 60)}h ${task.duration % 60}m` : '-'}</td>
                                        <td className="px-6 py-4 text-blue-600 truncate max-w-[150px]">
                                            {task.submissionLink ? (
                                                <a href={task.submissionLink} target="_blank" rel="noopener noreferrer" className="hover:underline">{t('reports.viewWork')}</a>
                                            ) : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    )
}
