'use client'

import { useState } from 'react'
import { approveLeave } from '@/actions/leave'
import { Check, X, Calendar, Clock, User as UserIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/components/LanguageContext'

interface LeaveRequest {
    id: string
    type: string
    startDate: Date | string
    endDate: Date | string
    days?: number | null
    hours?: number | null
    reason?: string | null
    user: {
        name: string
        department?: string | null
    }
}

export default function LeaveRequestsCard({ requests }: { requests: LeaveRequest[] }) {
    const [pendingRequests, setPendingRequests] = useState(requests)
    const [processingId, setProcessingId] = useState<string | null>(null)
    const { t } = useLanguage()

    const handleAction = async (id: string, approved: boolean) => {
        setProcessingId(id)

        // Optimistic update
        setPendingRequests(prev => prev.filter(r => r.id !== id))

        const result = await approveLeave(id, approved)

        if (result.error) {
            // Revert if error (simplified, ideally re-fetch)
            alert(t('leave.processError'))
        }
        setProcessingId(null)
    }

    if (pendingRequests.length === 0) {
        return (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
                <h2 className="text-lg font-bold text-slate-800 mb-4">{t('leave.title')}</h2>
                <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <p>{t('leave.noPending')}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                {t('leave.title')}
                <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">{pendingRequests.length}</span>
            </h2>

            <div className="space-y-4">
                {pendingRequests.map((req) => (
                    <div key={req.id} className="p-4 rounded-xl border border-slate-200 hover:border-blue-200 transition-colors bg-white group">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                                    {req.user.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">{req.user.name}</p>
                                    <p className="text-xs text-slate-500">{req.user.department ? req.user.department.replace(/_/g, ' ') : t('dept.general')}</p>
                                </div>
                            </div>
                            <span className={`text-xs font-medium px-2 py-1 rounded-md ${req.type === 'PERMISSION' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                                }`}>
                                {req.type.replace('VACATION_', '').replace('_', ' ')}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm text-slate-600 mb-3 bg-slate-50 p-3 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                <span>{new Date(req.startDate).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-slate-400" />
                                <span>
                                    {req.type === 'PERMISSION'
                                        ? `${req.hours} ${t('leave.hours')}`
                                        : `${req.days} ${t('leave.days')}`
                                    }
                                </span>
                            </div>
                            {req.reason && (
                                <div className="col-span-2 text-slate-500 text-xs mt-1 italic border-t border-slate-200 pt-2">
                                    "{req.reason}"
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleAction(req.id, true)}
                                disabled={processingId === req.id}
                                className="flex-1 bg-slate-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                            >
                                <Check className="w-4 h-4" />
                                {t('leave.approve')}
                            </button>
                            <button
                                onClick={() => handleAction(req.id, false)}
                                disabled={processingId === req.id}
                                className="flex-1 bg-white border border-slate-200 text-slate-700 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <X className="w-4 h-4" />
                                {t('leave.decline')}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
