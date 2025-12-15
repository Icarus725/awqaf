'use client'

import { X, Calendar, User, Clock, Link as LinkIcon, Building, MessageSquare } from 'lucide-react'
import { useState, useTransition } from 'react'
import { addComment } from '@/actions/task'
import { useLanguage } from '@/components/LanguageContext'

interface TaskDetailsModalProps {
    task: any
    onClose: () => void
}

export default function TaskDetailsModal({ task, onClose }: TaskDetailsModalProps) {
    const { t } = useLanguage()
    if (!task) return null

    console.log('[TaskDetailsModal] Task ID:', task.id)
    console.log('[TaskDetailsModal] Comments count:', task.comments?.length || 0)
    console.log('[TaskDetailsModal] Comments:', task.comments)

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 leading-tight">{task.title}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${task.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                task.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                    task.status === 'EDITS_REQUESTED' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                        'bg-slate-100 text-slate-700 border-slate-200'
                                }`}>
                                {task.status === 'EDITS_REQUESTED' ? t('task.editsRequested') :
                                    task.status === 'PENDING' ? t('task.pending') :
                                        task.status === 'IN_PROGRESS' ? t('task.inProgress') :
                                            task.status === 'REVIEW' ? t('task.review') :
                                                task.status === 'COMPLETED' ? t('task.completed') :
                                                    task.status.replace('_', ' ')}
                            </span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                    {/* Description */}
                    <div>
                        <h3 className="text-sm font-medium text-slate-900 mb-2">{t('modal.description')}</h3>
                        <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                            {task.description || t('task.noDescription')}
                        </p>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('task.assignment')}</h3>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 font-medium">
                                        {task.assignee?.name?.charAt(0) || <User className="w-4 h-4" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-900">{task.assignee?.name || t('task.unassigned')}</p>
                                        <p className="text-xs text-slate-500">{t('task.assignee')}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('modal.department')}</h3>
                                <div className="flex items-center gap-2 text-sm text-slate-600 p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <Building className="w-4 h-4" />
                                    <span>{task.department ? task.department.replace('_', ' ') : 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('task.timeline')}</h3>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <Calendar className="w-4 h-4 text-slate-400" />
                                        <span className="flex-1">{t('task.dueDateLabel')}</span>
                                        <span className="font-medium text-slate-900">{new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                    {task.startTime && (
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            <span className="flex-1">{t('task.startedLabel')}</span>
                                            <span className="font-medium text-slate-900">{new Date(task.startTime).toLocaleString()}</span>
                                        </div>
                                    )}
                                    {task.endTime && (
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            <span className="flex-1">{t('task.completedLabel')}</span>
                                            <span className="font-medium text-slate-900">{new Date(task.endTime).toLocaleString()}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submission Link */}
                    {task.submissionLink && (
                        <div>
                            <h3 className="text-sm font-medium text-slate-900 mb-2">{t('task.submission')}</h3>
                            <a
                                href={task.submissionLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors w-full"
                            >
                                <LinkIcon className="w-4 h-4" />
                                <span className="text-sm font-medium truncate">{task.submissionLink}</span>
                            </a>
                        </div>
                    )}

                    {/* Additional Metadata */}
                    <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-sm text-slate-500">
                        <div>
                            <span className="text-xs uppercase tracking-wider font-semibold block mb-1">{t('task.assignedByHeader')}</span>
                            <div className="flex items-center gap-2 text-slate-700 font-medium">
                                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">
                                    {task.createdBy?.name?.charAt(0) || '?'}
                                </div>
                                {task.createdBy?.name || t('task.unknown')}
                            </div>
                        </div>
                        <div>
                            <span className="text-xs uppercase tracking-wider font-semibold block mb-1">{t('task.createdOn')}</span>
                            <span className="text-slate-700 font-medium">{new Date(task.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>

                {/* Comments Section */}
                <div className="p-6 border-t border-slate-100 bg-slate-50">
                    <div className="flex items-center gap-2 mb-4">
                        <MessageSquare className="w-4 h-4 text-slate-900" />
                        <h3 className="text-sm font-semibold text-slate-900">{t('task.activityComments')}</h3>
                    </div>

                    {task.comments && task.comments.length > 0 ? (
                        <div className="space-y-4 mb-6 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                            {task.comments.map((comment: any) => (
                                <div key={comment.id} className="flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600 flex-shrink-0 border border-indigo-200">
                                        {comment.author?.name?.charAt(0) || '?'}
                                    </div>
                                    <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs font-bold text-slate-900">{comment.author?.name || t('task.unknownUser')}</span>
                                            <span className="text-[10px] text-slate-400">{new Date(comment.createdAt).toLocaleString()}</span>
                                        </div>
                                        <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{comment.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-6 text-slate-400 bg-slate-100/50 rounded-lg border border-dashed border-slate-200 mb-6">
                            <p className="text-sm italic">{t('task.noComments')}</p>
                        </div>
                    )}

                    <div className="border-t border-slate-200 pt-4">
                        <CommentForm taskId={task.id} />
                    </div>
                </div>
            </div>
        </div>
    )
}

function CommentForm({ taskId }: { taskId: string }) {
    const [comment, setComment] = useState('')
    const [isPending, startTransition] = useTransition()
    const { t } = useLanguage()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!comment.trim()) return

        // Optimistic UI update could happen here, but for simplicity we rely on revalidatePath
        const currentComment = comment
        setComment('') // Clear immediately for UX

        startTransition(async () => {
            const result = await addComment(taskId, currentComment)
            if (!result.success) {
                // If failed, restore comment (basic error handling)
                setComment(currentComment)
                alert(result.error || t('task.commentFailed'))
            }
            // Router refresh happens automatically via revalidatePath on server
        })
    }

    return (
        <form onSubmit={handleSubmit} className="flex gap-2">
            <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('task.writeReply')}
                className="flex-1 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                disabled={isPending}
            />
            <button
                type="submit"
                disabled={isPending || !comment.trim()}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center min-w-[80px] justify-center"
            >
                {isPending ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                    t('task.reply')
                )}
            </button>
        </form>
    )
}
