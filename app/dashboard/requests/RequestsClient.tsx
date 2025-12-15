'use client'

import { useState } from 'react'
import { Check, X, Calendar, Clock, User, FileText } from 'lucide-react'
import { approveLeave } from '@/actions/leave'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/components/LanguageContext'

interface Request {
    id: string
    type: string
    startDate: Date
    endDate: Date
    days: number | null
    hours: number | null
    reason: string | null
    createdAt: Date
    user: {
        name: string
        department: string | null
        role: string
    }
}

export default function RequestsClient({ requests }: { requests: any[] }) {
    const router = useRouter()
    const { t, language } = useLanguage()
    const [loadingId, setLoadingId] = useState<string | null>(null)

    const handleAction = async (id: string, approved: boolean) => {
        setLoadingId(id)
        await approveLeave(id, approved)
        setLoadingId(null)
        router.refresh()
    }

    const getTypeLabel = (type: string) => {
        if (type === 'PERMISSION') return t('leaves.type.permission')
        if (type === 'VACATION_CASUAL') return t('leaves.type.casual')
        if (type === 'VACATION_ANNUAL') return t('leaves.type.annual')
        return type.replace('VACATION_', '').replace('PERMISSION', 'Permission')
    }

    if (requests.length === 0) {
        return (
            <div className="p-8 text-center bg-white rounded-xl border border-slate-200 shadow-sm max-w-2xl mx-auto mt-10">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{t('requests.noPending.title')}</h3>
                <p className="text-slate-500 mt-1">{t('requests.noPending.subtitle')}</p>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">{t('requests.title')}</h1>

            <div className="grid gap-4">
                {requests.map((req) => (
                    <div key={req.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                            {/* Info */}
                            <div className="flex-1">
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-700 font-bold shrink-0">
                                        {req.user.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900">{req.user.name}</h3>
                                        <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                                            {req.user.department?.replace('_', ' ') || t('requests.noDept')}
                                        </p>
                                    </div>
                                    <div className="ml-auto md:hidden">
                                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${req.type === 'PERMISSION' ? 'bg-purple-50 text-purple-700' :
                                            req.type === 'VACATION_ANNUAL' ? 'bg-indigo-50 text-indigo-700' :
                                                'bg-sky-50 text-sky-700'
                                            }`}>
                                            {getTypeLabel(req.type)}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Calendar className="w-4 h-4 text-slate-400" />
                                            <span>
                                                {new Date(req.startDate).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                                                {req.type !== 'PERMISSION' && req.endDate && ` - ${new Date(req.endDate).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}`}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            <span className="font-medium">
                                                {req.type === 'PERMISSION' ? `${req.hours} ${t('leaves.hours')}` : `${req.days} ${t('leave.days')}`}
                                            </span>
                                        </div>
                                    </div>

                                    {req.reason && (
                                        <div className="bg-slate-50 p-3 rounded-lg text-slate-600 italic border border-slate-100">
                                            "{req.reason}"
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-row md:flex-col gap-2 items-center justify-center border-t md:border-t-0 md:border-l border-slate-100 md:pl-6 pt-4 md:pt-0">
                                <div className="hidden md:block mb-auto">
                                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${req.type === 'PERMISSION' ? 'bg-purple-50 text-purple-700' :
                                        req.type === 'VACATION_ANNUAL' ? 'bg-indigo-50 text-indigo-700' :
                                            'bg-sky-50 text-sky-700'
                                        }`}>
                                        {getTypeLabel(req.type)}
                                    </span>
                                </div>

                                <div className="flex gap-2 w-full md:w-auto mt-auto">
                                    <button
                                        onClick={() => handleAction(req.id, true)}
                                        disabled={loadingId === req.id}
                                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
                                    >
                                        <Check className="w-4 h-4" />
                                        {t('requests.approve')}
                                    </button>
                                    <button
                                        onClick={() => handleAction(req.id, false)}
                                        disabled={loadingId === req.id}
                                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
                                    >
                                        <X className="w-4 h-4" />
                                        {t('requests.decline')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
