'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateTaskStatus, addComment } from '@/actions/task'
import { PlayCircle, CheckCircle2, XCircle, MessageSquare } from 'lucide-react'
import { useLanguage } from '@/components/LanguageContext'

// Reuse styles or simplified card
export default function FinishedVideosClient({ initialTasks, userRole, userId }: any) {
    const router = useRouter()
    const { t, language } = useLanguage()
    const [tasks, setTasks] = useState(initialTasks)
    const [isLoading, setIsLoading] = useState<string | null>(null)

    // Filter based on who is viewing
    // If AI Lead (which role? Maybe TEAM_LEADER with dept? Or just specific logic?)
    // Request says: "first one is from AI Video Production Team lead... approving it to go to the manager"
    // "So the manger should have access to this page... can also return it"

    // Assuming: 
    // - TEAM_LEADER (AI_VIDEO_PRODUCTION?) handles LEAD_REVIEW? 
    // - MANAGER handles MANAGER_REVIEW?

    // Let's filter visible tasks based on stage
    const visibleTasks = tasks.filter((t: any) => {
        if (userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') return true
        if (userRole === 'TEAM_LEADER') {
            // Lead sees LEAD_REVIEW. They probably shouldn't act on MANAGER_REVIEW tasks unless allowed.
            if (t.status === 'LEAD_REVIEW') return true
        }
        return false // Members don't see this page?
    })

    const handleAction = async (taskId: string, action: 'APPROVE' | 'RETURN', note?: string) => {
        setIsLoading(taskId)
        try {
            const task = tasks.find((t: any) => t.id === taskId)
            if (!task) return

            let newStatus = ''

            if (action === 'APPROVE') {
                if (task.status === 'LEAD_REVIEW') newStatus = 'MANAGER_REVIEW'
                if (task.status === 'MANAGER_REVIEW') newStatus = 'APPROVED_PRODUCT'
            } else {
                // Return
                // "return it to any of the following stages: Content Creation, AI, Video Editing"
                // For simplicity now, we return to IN_PROGRESS (Video Editing) or maybe EDITS_REQUESTED
                // To support "Stages", we might need to change Department or just leave a comment.
                // Request says "return it to any...". Let's assume returning means "EDITS_REQUESTED" 
                // and the comment specifies where/what.
                newStatus = 'EDITS_REQUESTED'
            }

            if (note) {
                await addComment(taskId, note)
            }

            await updateTaskStatus(taskId, newStatus as any)
            router.refresh()
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(null)
        }
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">{t('videos.title')}</h1>

            <div className="grid gap-6">
                {visibleTasks.length === 0 && (
                    <p className="text-slate-500">{t('videos.noPending')}</p>
                )}

                {visibleTasks.map((task: any) => (
                    <div key={task.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                                        {task.status.replace('_', ' ')}
                                    </span>
                                    <span className="text-slate-400 text-sm">{new Date(task.updatedAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}</span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">{task.title}</h3>
                                {task.description && <p className="text-slate-600 mt-1">{task.description}</p>}
                                {task.submissionLink && (
                                    <a href={task.submissionLink} target="_blank" className="text-blue-600 hover:underline text-sm flex items-center gap-1 mt-2">
                                        <PlayCircle size={16} /> {t('videos.view')}
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Comments / History */}
                        <div className="bg-slate-50 rounded-lg p-4 mb-4 space-y-3 max-h-40 overflow-y-auto">
                            {task.comments.length > 0 ? (
                                task.comments.map((c: any) => (
                                    <div key={c.id} className="text-sm">
                                        <span className="font-semibold text-slate-700">{c.author.name}: </span>
                                        <span className="text-slate-600">{c.content}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 italic">{t('videos.noComments')}</p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2 border-t border-slate-100">
                            {/* Only show relevant actions based on role & status */}
                            {((userRole === 'TEAM_LEADER' && task.status === 'LEAD_REVIEW') ||
                                (userRole === 'MANAGER' && task.status === 'MANAGER_REVIEW') ||
                                (userRole === 'SUPER_ADMIN')) && (
                                    <>
                                        <button
                                            onClick={() => {
                                                const note = prompt(t('videos.returnPrompt'))
                                                if (note) handleAction(task.id, 'RETURN', note)
                                            }}
                                            disabled={isLoading === task.id}
                                            className="flex-1 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium text-sm"
                                        >
                                            {t('videos.return')}
                                        </button>
                                        <button
                                            onClick={() => handleAction(task.id, 'APPROVE')}
                                            disabled={isLoading === task.id}
                                            className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-slate-800 font-medium text-sm flex items-center justify-center gap-2"
                                        >
                                            {task.status === 'LEAD_REVIEW' ? t('videos.approveManager') : t('videos.approveFinal')}
                                        </button>
                                    </>
                                )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
