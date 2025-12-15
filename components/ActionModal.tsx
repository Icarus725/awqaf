'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { useLanguage } from '@/components/LanguageContext'

export type ActionType = 'REQUEST_CHANGES' | 'DELAY' | 'REQUEST_EDIT' | 'DELETE'

interface ActionModalProps {
    type: ActionType
    onClose: () => void
    onConfirm: (data: any) => Promise<void>
}

export default function ActionModal({ type, onClose, onConfirm }: ActionModalProps) {
    const [comment, setComment] = useState('')
    const [date, setDate] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const { t } = useLanguage()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (type === 'REQUEST_CHANGES' && !comment.trim()) {
            return // Mandatory comment
        }

        setIsLoading(true)
        try {
            await onConfirm({ comment, date })
            onClose()
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    const getTitle = () => {
        switch (type) {
            case 'REQUEST_CHANGES': return t('actionModal.requestChanges.title')
            case 'DELAY': return t('actionModal.delay.title')
            case 'REQUEST_EDIT': return t('actionModal.requestEdit.title')
            case 'DELETE': return t('actionModal.delete.title')
        }
    }

    const getDescription = () => {
        switch (type) {
            case 'REQUEST_CHANGES': return t('actionModal.requestChanges.desc')
            case 'DELAY': return t('actionModal.delay.desc')
            case 'REQUEST_EDIT': return t('actionModal.requestEdit.desc')
            case 'DELETE': return t('actionModal.delete.desc')
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-bold text-slate-800">{getTitle()}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <p className="text-sm text-slate-500">{getDescription()}</p>

                    {(type === 'REQUEST_CHANGES' || type === 'REQUEST_EDIT') && (
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                                {type === 'REQUEST_CHANGES' ? t('actionModal.feedbackRequired') : t('actionModal.reasonRequired')}
                            </label>
                            <textarea
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm min-h-[100px]"
                                placeholder={type === 'REQUEST_CHANGES' ? t('actionModal.placeholder.feedback') : t('actionModal.placeholder.reason')}
                                required
                                autoFocus
                            />
                        </div>
                    )}

                    {type === 'DELAY' && (
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('actionModal.newDueDate')}</label>
                            <input
                                type="date"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                required
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                    )}

                    {type === 'DELETE' && (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm">
                            <p><strong>{t('actionModal.warning')}</strong> {t('actionModal.deleteWarning')}</p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            {t('action.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 ${type === 'DELETE' ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-900 hover:bg-slate-800'
                                }`}
                        >
                            {isLoading ? t('actionModal.processing') : type === 'DELETE' ? t('actionModal.delete.title') : t('actionModal.confirm')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
