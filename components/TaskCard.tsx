'use client'

import { useState } from 'react'
import { CheckCircle2, Clock, AlertCircle, MessageSquare, User, Calendar, Link as LinkIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'REVIEW' | 'EDITS_REQUESTED' | 'COMPLETED'

interface Task {
    id: string
    title: string
    description?: string
    status: TaskStatus
    dueDate: Date
    assignee?: {
        name: string
    }
    startTime?: Date | null
    endTime?: Date | null
    duration?: number | null
    submissionLink?: string | null
    comments?: Array<{ id: string }>
}

interface TaskCardProps {
    task: Task
    onStatusChange?: (taskId: string, newStatus: TaskStatus, submissionLink?: string, comment?: string) => void
    onAction?: (taskId: string, action: 'REQUEST_CHANGES' | 'DELAY' | 'REQUEST_EDIT') => void
    onComplete?: (taskId: string) => void
    onShowDetails?: () => void
    userRole: 'MEMBER' | 'TEAM_LEADER' | 'MANAGER' | 'SUPER_ADMIN'
}

const statusConfig = {
    PENDING: { label: 'Pending', icon: Clock, className: 'bg-amber-50 text-amber-700 border-amber-200' },
    IN_PROGRESS: { label: 'In Progress', icon: Clock, className: 'bg-blue-50 text-blue-700 border-blue-200' },
    REVIEW: { label: 'In Review', icon: AlertCircle, className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    EDITS_REQUESTED: { label: 'Edits Requested', icon: AlertCircle, className: 'bg-red-50 text-red-700 border-red-200' },
    COMPLETED: { label: 'Completed', icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}

export default function TaskCard({ task, onStatusChange, onAction, onComplete, onShowDetails, userRole }: TaskCardProps) {
    const [submissionLink, setSubmissionLink] = useState('')
    const [showLinkInput, setShowLinkInput] = useState(false)

    const config = statusConfig[task.status]
    const Icon = config.icon
    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED'

    const handleStartTask = async () => {
        if (onStatusChange) {
            await onStatusChange(task.id, 'IN_PROGRESS')
        }
    }

    const handleEndTask = async () => {
        if (!showLinkInput) {
            setShowLinkInput(true)
            return
        }

        if (!submissionLink.trim()) {
            return // Prevent submission without link
        }

        if (onStatusChange) {
            await onStatusChange(task.id, 'REVIEW', submissionLink)
            setShowLinkInput(false)
        }
    }

    // Helper to format duration if available
    const durationText = task.duration ? `${Math.floor(task.duration / 60)}h ${task.duration % 60}m` : null

    return (
        <div className="group bg-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-200">
            <div className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-2">
                            <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1.5", config.className)}>
                                <Icon className="w-3.5 h-3.5" />
                                {config.label}
                            </span>
                            {isOverdue && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
                                    Overdue
                                </span>
                            )}
                            {durationText && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-50 text-slate-600 border border-slate-200 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {durationText}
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
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                        {task.assignee && (
                            <div className="flex items-center gap-2" title="Assignee">
                                <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-medium text-slate-600">
                                    {task.assignee.name.charAt(0)}
                                </div>
                                <span className="truncate max-w-[100px]">{task.assignee.name}</span>
                            </div>
                        )}
                        <div className={cn("flex items-center gap-1.5", isOverdue ? "text-red-600" : "")}>
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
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
                                Start Task
                            </button>
                        )}
                        {(task.status === 'IN_PROGRESS' || task.status === 'EDITS_REQUESTED') && (
                            <div className="w-full space-y-3">
                                {showLinkInput && (
                                    <input
                                        type="url"
                                        placeholder="Paste work link here (required)..."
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
                                    {showLinkInput ? 'Submit & Finish' : 'Finish Task'}
                                </button>
                            </div>
                        )}
                    </>
                )}

                {(userRole === 'TEAM_LEADER' || userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') && task.status === 'REVIEW' && (
                    <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                            <button
                                onClick={() => onAction?.(task.id, 'REQUEST_EDIT')}
                                className="flex-1 py-1.5 px-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded shadow-sm transition-colors"
                            >
                                Req. Edit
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
                                Reject
                            </button>
                            <button
                                onClick={() => onStatusChange?.(task.id, 'COMPLETED')}
                                className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded shadow-sm transition-colors"
                            >
                                Approve
                            </button>
                        </div>
                    </div>
                )}

                <button
                    onClick={() => onShowDetails?.()}
                    className="w-full inline-flex justify-center items-center py-2 px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded shadow-sm transition-colors"
                >
                    Details
                </button>
            </div>
        </div>
    )
}
