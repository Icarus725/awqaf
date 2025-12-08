'use client'

import { useState } from 'react'
import { X, MessageSquare, Calendar, Clock } from 'lucide-react'

export type ActionType = 'REQUEST_CHANGES' | 'DELAY' | 'REQUEST_EDIT'

interface ActionModalProps {
    type: ActionType
    onClose: () => void
    onConfirm: (data: any) => Promise<void>
}

export default function ActionModal({ type, onClose, onConfirm }: ActionModalProps) {
    const [comment, setComment] = useState('')
    const [date, setDate] = useState('')
    const [isLoading, setIsLoading] = useState(false)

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
            case 'REQUEST_CHANGES': return 'Request Changes'
            case 'DELAY': return 'Delay Task'
            case 'REQUEST_EDIT': return 'Request Edit Access'
        }
    }

    const getDescription = () => {
        switch (type) {
            case 'REQUEST_CHANGES': return 'Please describe the changes needed. This feedback will be sent to the assignee.'
            case 'DELAY': return 'Select a new due date for this task.'
            case 'REQUEST_EDIT': return 'Notify the assignee that you need edit permissions (e.g. Google Drive, Figma). A reason is required.'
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
                                {type === 'REQUEST_CHANGES' ? 'Feedback (Required)' : 'Reason (Required)'}
                            </label>
                            <textarea
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm min-h-[100px]"
                                placeholder={type === 'REQUEST_CHANGES' ? "e.g. The intro needs more energy..." : "e.g. Need editor access to the Doc..."}
                                required
                                autoFocus
                            />
                        </div>
                    )}

                    {type === 'DELAY' && (
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">New Due Date</label>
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

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                        >
                            {isLoading ? 'Confirming...' : 'Confirm'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
