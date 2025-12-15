'use client'

import { useState } from 'react'
import { Search, Clock, FileText, User } from 'lucide-react'
import { useLanguage } from '@/components/LanguageContext'

interface Log {
    id: string
    action: string
    entityType: string
    entityId: string
    details: string | null
    createdAt: Date
    user: {
        name: string
        role: string
    }
}

export default function ActivityClient({ logs }: { logs: Log[] }) {
    const { t, language } = useLanguage()
    const [filter, setFilter] = useState('')

    const filteredLogs = logs.filter(log =>
        log.action.toLowerCase().includes(filter.toLowerCase()) ||
        log.user.name.toLowerCase().includes(filter.toLowerCase()) ||
        log.details?.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{t('activity.title')}</h1>
                    <p className="text-slate-500">{t('activity.subtitle')}</p>
                </div>
                <div className="relative">
                    <Search className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`} />
                    <input
                        type="text"
                        placeholder={t('activity.searchPlaceholder')}
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className={`${language === 'ar' ? 'pr-9 pl-4' : 'pl-9 pr-4'} py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900`}
                    />
                </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className={`px-4 py-3 font-medium text-slate-500 ${language === 'ar' ? 'text-right' : 'text-left'}`}>{t('activity.table.time')}</th>
                            <th className={`px-4 py-3 font-medium text-slate-500 ${language === 'ar' ? 'text-right' : 'text-left'}`}>{t('activity.table.user')}</th>
                            <th className={`px-4 py-3 font-medium text-slate-500 ${language === 'ar' ? 'text-right' : 'text-left'}`}>{t('activity.table.action')}</th>
                            <th className={`px-4 py-3 font-medium text-slate-500 ${language === 'ar' ? 'text-right' : 'text-left'}`}>{t('activity.table.details')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredLogs.map(log => (
                            <tr key={log.id} className="hover:bg-slate-50/50">
                                <td className="px-4 py-3 text-slate-500 font-mono text-xs">
                                    {new Date(log.createdAt).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}
                                </td>
                                <td className="px-4 py-3 text-slate-900 font-medium">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                                            {log.user.name.charAt(0)}
                                        </div>
                                        {log.user.name}
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${log.action.includes('CREATED') ? 'bg-emerald-50 text-emerald-700' :
                                        log.action.includes('DELETED') ? 'bg-red-50 text-red-700' :
                                            log.action.includes('UPDATED') ? 'bg-blue-50 text-blue-700' :
                                                'bg-slate-100 text-slate-700'
                                        }`}>
                                        {log.action.replace('TASK_', '')}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-slate-600 max-w-md truncate" title={log.details || ''}>
                                    {log.details || '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredLogs.length === 0 && (
                    <div className="p-8 text-center text-slate-500">
                        {t('activity.noActivity')}
                    </div>
                )}
            </div>
        </div>
    )
}
