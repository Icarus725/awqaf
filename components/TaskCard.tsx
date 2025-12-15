'use client'

import { Calendar, Clock, AlertCircle, CheckCircle2, FileText, User, Trash2, Pencil, Link as LinkIcon, EyeOff } from 'lucide-react'
import { useState } from 'react'

// Define the updated TaskStatus type to match Prisma and workflow
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'REVIEW' | 'EDITS_REQUESTED' | 'COMPLETED' | 'LEAD_REVIEW' | 'MANAGER_REVIEW' | 'APPROVED_PRODUCT'

interface Task {
    id: string
    title: string
    description?: string
    status: string // Relaxed from TaskStatus to handle dynamic strings
    priority: string
    dueDate: string
    assignee?: {
        name: string | null
    } | null
    createdBy?: {
        name: string | null
    } | null
    createdAt: string
    submissionLink?: string | null
}

interface TaskCardProps {
    task: any
    onStatusChange?: (id: string, status: string, submissionLink?: string) => void
    onAction?: (id: string, type: 'REQUEST_CHANGES' | 'DELAY' | 'REQUEST_EDIT' | 'DELETE' | 'EDIT') => void
    onComplete?: (id: string) => void
    onShowDetails?: () => void
    onToggleVisibility?: () => void
    userRole: string
}

// ... (in component body)



import { useLanguage } from '@/components/LanguageContext'

export default function TaskCard({ task, onStatusChange, onAction, onComplete, onShowDetails, onToggleVisibility, userRole }: TaskCardProps) {
    const [submissionLink, setSubmissionLink] = useState('')
    const [showLinkInput, setShowLinkInput] = useState(false)
    const { t } = useLanguage()

    // Status configuration for UI (Moved inside to use 't')
    const statusConfig: Record<string, { label: string, icon: any, className: string }> = {
        PENDING: { label: t('task.pending'), icon: Clock, className: 'bg-slate-100 text-slate-700 border-slate-200' },
        IN_PROGRESS: { label: t('task.inProgress'), icon: Clock, className: 'bg-blue-50 text-blue-700 border-blue-200' },
        REVIEW: { label: t('task.review'), icon: FileText, className: 'bg-purple-50 text-purple-700 border-purple-200' },
        EDITS_REQUESTED: { label: t('task.editsRequested'), icon: AlertCircle, className: 'bg-amber-50 text-amber-700 border-amber-200' },
        COMPLETED: { label: t('task.completed'), icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
        LEAD_REVIEW: { label: 'Lead Review', icon: FileText, className: 'bg-indigo-50 text-indigo-700 border-indigo-200' }, // Custom flows might keep English or need new keys
        MANAGER_REVIEW: { label: 'Manager Review', icon: FileText, className: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200' },
        APPROVED_PRODUCT: { label: 'Approved Product', icon: CheckCircle2, className: 'bg-teal-50 text-teal-700 border-teal-200' },
    }

    // Fallback for unknown statuses
    const config = statusConfig[task.status] || { label: task.status, icon: Clock, className: 'bg-gray-100 text-gray-700 border-gray-200' }

    const Icon = config.icon
    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED'

    const handleStartTask = async () => {
        if (onStatusChange) {
            onStatusChange(task.id, 'IN_PROGRESS')
        }
    }

    const handleEndTask = async () => {
        if (!showLinkInput) {
            setShowLinkInput(true)
            return
        }

        // Validate URL
        try {
            const url = new URL(submissionLink)
            if (!['http:', 'https:'].includes(url.protocol)) {
                alert('Please enter a valid URL starting with http:// or https://')
                return
            }
        } catch (_) {
            alert('Please enter a valid URL (e.g., https://example.com)')
            return
        }

        if (onStatusChange) {
            onStatusChange(task.id, 'REVIEW', submissionLink)
        }
    }

    const cn = (...classes: (string | undefined | null | false)[]) => {
        return classes.filter(Boolean).join(' ')
    }

    // Determine if user has special permissions
    const canManage = userRole === 'MANAGER' || userRole === 'SUPER_ADMIN' || userRole === 'TEAM_LEADER'

    // Department Color Mapping (Lite/Pastel)
    const deptColors: Record<string, string> = {
        'SHARII_WRITING': 'bg-emerald-50/60 border-emerald-100',
        'CONTENT_WRITING': 'bg-blue-50/60 border-blue-100',
        'AI_VIDEO_PRODUCTION': 'bg-purple-50/60 border-purple-100',
        'MONTAGE': 'bg-amber-50/60 border-amber-100',
    }

    const deptClass = (userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') && task.department
        ? deptColors[task.department] || 'bg-white border-slate-200'
        : 'bg-white border-slate-200'

    return (
        <div className={cn("rounded-xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group relative", deptClass)}>
            {/* Visibility Toggle Button */}
            {onToggleVisibility && (
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        onToggleVisibility()
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-slate-100 text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    title={t('dashboard.hidden')}
                >
                    <EyeOff className="w-3.5 h-3.5" />
                </button>
            )}

            <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                    <div className={cn("px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5", config.className)}>
                        <Icon className="w-3.5 h-3.5" />
                        {config.label}
                    </div>
                </div>

                <div className="mb-3">
                    <div className="flex justify-between items-start gap-2 mb-1">
                        <div>
                            {task.duration && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 mb-1">
                                    <Clock className="w-3 h-3" />
                                    {Math.floor(task.duration / 60)}h {task.duration % 60}m
                                </span>
                            )}
                        </div>
                        <h3 className="font-semibold text-slate-900 text-lg leading-tight">{task.title}</h3>
                    </div>
                </div>

                {task.description && (
                    <p className="text-slate-500 text-sm mb-4 line-clamp-2 leading-relaxed">
                        {task.description}
                    </p>
                )}

                {/* Return Feedback Display */}
                {task.status === 'EDITS_REQUESTED' && task.comments && task.comments.length > 0 && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-800">
                        <strong className="block font-semibold mb-1 flex items-center gap-1 text-red-900">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {t('task.latestFeedback')}:
                        </strong>
                        <p className="italic">"{task.comments[0].content}"</p>
                        <p className="text-xs text-red-400 mt-1">- {task.comments[0].author?.name || 'Reviewer'}</p>
                    </div>
                )}

                {/* Submission Link Display */}
                {task.submissionLink && (
                    <div className="mb-4 p-3 bg-slate-50 rounded border border-slate-100 flex items-center gap-2 text-sm text-blue-600">
                        <LinkIcon className="w-4 h-4" />
                        <a href={task.submissionLink} target="_blank" rel="noopener noreferrer" className="hover:underline truncate">
                            {task.submissionLink}
                        </a>
                    </div>
                )}

                <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                    <div className="flex flex-col gap-1 text-sm text-slate-500">
                        {task.assignee && (
                            <div className="flex items-center gap-2" title="Assignee">
                                <User className="w-4 h-4 text-slate-400" />
                                <span className="truncate max-w-[150px]">{task.assignee.name}</span>
                            </div>
                        )}
                        {task.createdBy && (
                            <div className="flex items-center gap-2 text-xs text-slate-400" title="Assigned By">
                                <span className="text-slate-300">{t('task.assignedBy')}</span>
                                <span className="truncate max-w-[150px]">{task.createdBy.name}</span>
                            </div>
                        )}
                    </div>
                    <div className={cn("flex items-center gap-1.5 text-sm", isOverdue ? "text-red-600" : "text-slate-500")}>
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            {/* Actions Bar */}
            <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 rounded-b-lg flex flex-col gap-3">
                {userRole === 'MEMBER' && (
                    <>
                        {task.status === 'PENDING' && (
                            <button
                                onClick={handleStartTask}
                                className="w-full inline-flex justify-center items-center py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded shadow-sm transition-colors"
                            >
                                {t('action.start')}
                            </button>
                        )}
                        {(task.status === 'IN_PROGRESS' || task.status === 'EDITS_REQUESTED') && (
                            <div className="w-full space-y-3">
                                {showLinkInput && (
                                    <input
                                        type="url"
                                        placeholder={t('task.pasteLink')}
                                        value={submissionLink}
                                        onChange={(e) => setSubmissionLink(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        autoFocus
                                    />
                                )}
                                <button
                                    onClick={handleEndTask}
                                    disabled={showLinkInput && !submissionLink.trim()}
                                    className="w-full inline-flex justify-center items-center py-2 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded shadow-sm transition-colors"
                                >
                                    {showLinkInput ? t('task.submitAndFinish') : t('task.finishTask')}
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* Standard Review Workflow */}
                {canManage && task.status === 'REVIEW' && (
                    <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                            <button
                                onClick={() => onAction?.(task.id, 'REQUEST_EDIT')}
                                className="flex-1 py-1.5 px-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded shadow-sm transition-colors"
                            >
                                {t('task.reqEdit')}
                            </button>
                            <button
                                onClick={() => onAction?.(task.id, 'DELAY')}
                                className="flex-1 py-1.5 px-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded shadow-sm transition-colors"
                            >
                                Delay
                            </button>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => onAction?.(task.id, 'REQUEST_CHANGES')}
                                className="flex-1 py-2 px-3 bg-red-50 border border-red-100 hover:bg-red-100 text-red-700 text-sm font-medium rounded shadow-sm transition-colors"
                            >
                                {t('task.reject')}
                            </button>
                            <button
                                onClick={() => onStatusChange?.(task.id, 'COMPLETED')}
                                className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded shadow-sm transition-colors"
                            >
                                {t('action.approve')}
                            </button>
                        </div>
                    </div>
                )}

                {/* Video Workflow: Lead Review */}
                {userRole === 'TEAM_LEADER' && task.status === 'LEAD_REVIEW' && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => onAction?.(task.id, 'REQUEST_CHANGES')}
                            className="flex-1 py-2 px-3 bg-red-50 border border-red-100 hover:bg-red-100 text-red-700 text-sm font-medium rounded shadow-sm transition-colors"
                        >
                            {t('action.return')}
                        </button>
                        <button
                            onClick={() => onStatusChange?.(task.id, 'MANAGER_REVIEW')}
                            className="flex-1 py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded shadow-sm transition-colors"
                        >
                            {t('task.approveToManager')}
                        </button>
                    </div>
                )}

                {/* Video Workflow: Manager Review */}
                {(userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') && task.status === 'MANAGER_REVIEW' && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => onAction?.(task.id, 'REQUEST_CHANGES')}
                            className="flex-1 py-2 px-3 bg-red-50 border border-red-100 hover:bg-red-100 text-red-700 text-sm font-medium rounded shadow-sm transition-colors"
                        >
                            {t('action.return')}
                        </button>
                        <button
                            onClick={() => onStatusChange?.(task.id, 'APPROVED_PRODUCT')}
                            className="flex-1 py-2 px-3 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded shadow-sm transition-colors"
                        >
                            {t('task.finalApprove')}
                        </button>
                    </div>
                )}

                {/* EDIT / DELETE ACTIONS for PENDING tasks ONLY */}
                {canManage && task.status === 'PENDING' && (
                    <div className="flex gap-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                onAction?.(task.id, 'DELETE')
                            }}
                            className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all text-xs font-medium"
                            title={t('action.delete')}
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            {t('action.delete')}
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                onAction?.(task.id, 'EDIT')
                            }}
                            className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-all text-xs font-medium"
                            title={t('action.edit')}
                        >
                            <Pencil className="w-3.5 h-3.5" />
                            {t('action.edit')}
                        </button>
                    </div>
                )}
                {/* LOCKED MSG for Managed Roles when Task Started */}
                {canManage && task.status !== 'PENDING' && task.status !== 'COMPLETED' && !['REVIEW', 'LEAD_REVIEW', 'MANAGER_REVIEW'].includes(task.status) && (
                    <div className="p-2 text-center">
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold flex items-center justify-center gap-1">
                            <Clock className="w-3 h-3" />
                            {t('task.startedLocked')}
                        </span>
                    </div>
                )}

                <button
                    onClick={() => onShowDetails?.()}
                    className="w-full inline-flex justify-center items-center py-2 px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded shadow-sm transition-colors"
                >
                    {t('task.details')}
                </button>
            </div>
        </div>
    )
}
