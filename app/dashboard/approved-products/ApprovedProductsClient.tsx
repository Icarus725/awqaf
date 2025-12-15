'use client'

import { PlayCircle, CheckCircle } from 'lucide-react'
import { useLanguage } from '@/components/LanguageContext'

export default function ApprovedProductsClient({ tasks }: { tasks: any[] }) {
    const { t, language } = useLanguage()

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">{t('products.title')}</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tasks.map((task) => (
                    <div key={task.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div className="h-40 bg-slate-900/5 flex items-center justify-center relative group">
                            <PlayCircle className="w-12 h-12 text-slate-400 group-hover:text-blue-600 transition-colors" />
                            {task.submissionLink && (
                                <a href={task.submissionLink} target="_blank" className="absolute inset-0" aria-label="View Video" />
                            )}
                        </div>
                        <div className="p-4">
                            <div className="flex items-center gap-2 mb-2 text-green-600 text-xs font-bold uppercase tracking-wide">
                                <CheckCircle size={14} />
                                {t('products.finalApproved')}
                            </div>
                            <h3 className="font-bold text-slate-900 mb-1">{task.title}</h3>
                            <p className="text-sm text-slate-500 mb-3 line-clamp-2">{task.description}</p>
                            <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-100 pt-3">
                                <span>{task.assignee?.name}</span>
                                <span>{new Date(task.updatedAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}</span>
                            </div>
                        </div>
                    </div>
                ))}

                {tasks.length === 0 && (
                    <div className="col-span-full text-center py-12 text-slate-500">
                        {t('products.noProducts')}
                    </div>
                )}
            </div>
        </div>
    )
}
