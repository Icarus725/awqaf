'use client'

import { useState } from 'react'
import { applyLeave, LeaveType } from '@/actions/leave'
import { CalendarDays, Clock, Heart, Palmtree, Plane } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/components/LanguageContext'

interface LeaveClientProps {
    userName: string
    stats: {
        permissions: number
        casualUsed: number
        annualUsed: number
    }
}

export default function LeaveClient({ userName, stats }: LeaveClientProps) {
    const router = useRouter()
    const { t } = useLanguage()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    // Form State
    const [leaveType, setLeaveType] = useState<'PERMISSION' | 'VACATION'>('PERMISSION')
    const [vacationType, setVacationType] = useState<'CASUAL' | 'ANNUAL'>('CASUAL')

    // Fields
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [hours, setHours] = useState(0)
    const [days, setDays] = useState(0)
    const [reason, setReason] = useState('')

    // Auto-calculate days
    const handleDateChange = (start: string, end: string) => {
        setStartDate(start)
        setEndDate(end)

        if (start && end) {
            const s = new Date(start)
            const e = new Date(end)
            if (!isNaN(s.getTime()) && !isNaN(e.getTime())) {
                const diffTime = Math.abs(e.getTime() - s.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                setDays(diffDays)
            }
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        setMessage(null)

        const type: LeaveType = leaveType === 'PERMISSION'
            ? 'PERMISSION'
            : (vacationType === 'CASUAL' ? 'VACATION_CASUAL' : 'VACATION_ANNUAL')

        const result = await applyLeave({
            type,
            startDate,
            endDate: leaveType === 'VACATION' ? endDate : undefined,
            days: leaveType === 'VACATION' ? days : undefined,
            hours: leaveType === 'PERMISSION' ? Number(hours) : undefined,
            reason
        })

        if (result.error) {
            setMessage({ type: 'error', text: result.error })
        } else {
            setMessage({ type: 'success', text: t('leaves.success') })
            // Reset form
            setReason('')
            setStartDate('')
            setEndDate('')
            setHours(0)
            setDays(0)
        }
        setIsSubmitting(false)
    }

    return (
        <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">{t('leaves.pageTitle')}</h1>
                <p className="text-slate-600 mt-2">{t('leaves.pageSubtitle')}</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Permission Card */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Clock className="w-24 h-24 text-blue-600" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-slate-500 mb-2 font-medium">
                            <Clock className="w-5 h-5" />
                            {t('leaves.card.permissions')}
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-bold text-slate-900">{stats.permissions}</span>
                            <span className="text-xl text-slate-400">/ 2 {t('leaves.card.usedSuffix')}</span>
                        </div>
                        <div className="mt-4 w-full bg-slate-100 rounded-full h-2">
                            <div className={`h-2 rounded-full ${stats.permissions >= 2 ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${(stats.permissions / 2) * 100}%` }}></div>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">{t('leaves.card.maxHours')}</p>
                    </div>
                </div>

                {/* Casual Card */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Heart className="w-24 h-24 text-rose-600" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-slate-500 mb-2 font-medium">
                            <Heart className="w-5 h-5" />
                            {t('leaves.card.casual')}
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-bold text-slate-900">{stats.casualUsed}</span>
                            <span className="text-xl text-slate-400">/ 6 {t('leave.days')}</span>
                        </div>
                        <div className="mt-4 w-full bg-slate-100 rounded-full h-2">
                            <div className={`h-2 rounded-full ${stats.casualUsed >= 6 ? 'bg-red-500' : 'bg-rose-500'}`} style={{ width: `${(stats.casualUsed / 6) * 100}%` }}></div>
                        </div>
                    </div>
                </div>

                {/* Annual Card */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Palmtree className="w-24 h-24 text-emerald-600" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-slate-500 mb-2 font-medium">
                            <Palmtree className="w-5 h-5" />
                            {t('leaves.card.annual')}
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-bold text-slate-900">{stats.annualUsed}</span>
                            <span className="text-xl text-slate-400">/ 21 {t('leave.days')}</span>
                        </div>
                        <div className="mt-4 w-full bg-slate-100 rounded-full h-2">
                            <div className={`h-2 rounded-full ${stats.annualUsed >= 21 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${(stats.annualUsed / 21) * 100}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Application Form */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                    <Plane className="w-5 h-5 text-slate-600" />
                    <h2 className="font-semibold text-lg text-slate-900">{t('leaves.form.title')}</h2>
                </div>

                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
                        {/* Type Selection */}
                        <div className="flex p-1 bg-slate-100 rounded-lg w-fit">
                            <button
                                type="button"
                                onClick={() => setLeaveType('PERMISSION')}
                                className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${leaveType === 'PERMISSION' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                {t('leaves.type.permission')}
                            </button>
                            <button
                                type="button"
                                onClick={() => setLeaveType('VACATION')}
                                className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${leaveType === 'VACATION' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                {t('leaves.type.vacation')}
                            </button>
                        </div>

                        {/* Sub-Selection for Vacation */}
                        {leaveType === 'VACATION' && (
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700">{t('leaves.vacationType')}</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="vacationType"
                                            value="CASUAL"
                                            checked={vacationType === 'CASUAL'}
                                            onChange={() => setVacationType('CASUAL')}
                                            className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                                        />
                                        <span className="text-slate-700">{t('leaves.type.casual')}</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="vacationType"
                                            value="ANNUAL"
                                            checked={vacationType === 'ANNUAL'}
                                            onChange={() => setVacationType('ANNUAL')}
                                            className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                                        />
                                        <span className="text-slate-700">{t('leaves.type.annual')}</span>
                                    </label>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {leaveType === 'PERMISSION' ? (
                                <>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-slate-700">{t('leaves.date')} <span className="text-red-500">*</span></label>
                                        <input
                                            type="date"
                                            required
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-slate-700">{t('leaves.hours')} <span className="text-red-500">*</span></label>
                                        <input
                                            type="number"
                                            required
                                            min="0.5"
                                            max="4"
                                            step="0.5"
                                            value={hours}
                                            onChange={(e) => setHours(Number(e.target.value))}
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        />
                                        <p className="text-xs text-slate-500">{t('leaves.maxHours')}</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-slate-700">{t('leaves.startDate')} <span className="text-red-500">*</span></label>
                                        <input
                                            type="date"
                                            required
                                            value={startDate}
                                            onChange={(e) => handleDateChange(e.target.value, endDate)}
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-slate-700">{t('leaves.endDate')} <span className="text-red-500">*</span></label>
                                        <input
                                            type="date"
                                            required
                                            value={endDate}
                                            onChange={(e) => handleDateChange(startDate, e.target.value)}
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-slate-700 bg-slate-50 p-2 rounded border border-slate-200 block w-full">
                                            {t('leaves.totalDuration')} <span className="font-bold text-blue-600">{days} {t('leave.days')}</span>
                                        </p>
                                    </div>
                                </>
                            )}

                            <div className="md:col-span-2 space-y-2">
                                <label className="block text-sm font-medium text-slate-700">{t('leaves.reason')}</label>
                                <textarea
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all h-24 resize-none"
                                    placeholder={t('leaves.reasonPlaceholder')}
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                ></textarea>
                            </div>
                        </div>

                        {message && (
                            <div className={`p-4 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                {message.text}
                            </div>
                        )}

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isSubmitting ? (
                                    <>{t('leaves.processing')}</>
                                ) : (
                                    <>
                                        {t('leaves.submit')}
                                        <Plane className="w-4 h-4 ml-1" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
