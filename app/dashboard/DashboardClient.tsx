'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
    LayoutDashboard,
    ListTodo,
    CheckCircle2,
    Clock,
    Plus,
    Search,
    Filter,
    MoreVertical,
    CheckSquare,
    BarChart3,
    Eye,
    EyeOff
} from 'lucide-react'
import TaskCard from '@/components/TaskCard'
import TaskDetailsModal from '@/components/TaskDetailsModal'
import ActionModal, { ActionType } from '@/components/ActionModal'
import { updateTaskStatus, delayTask, addComment } from '@/actions/task'
import PerformanceChart from '@/components/PerformanceChart'
import NotificationBar from '@/components/NotificationBar'
import { CreateTaskModal } from '@/components/CreateTaskModal'
import { useNotifications } from '@/components/NotificationContext'
import { useLanguage } from '@/components/LanguageContext'

interface DashboardClientProps {
    initialTasks: any[]
    notifications: any[]
    userRole: string
    userDepartment?: string
    users: any[]
    dailyTarget: number
    userName: string
}

export default function DashboardClient({ initialTasks, notifications, userRole, userDepartment, users, dailyTarget, userName }: DashboardClientProps) {
    const router = useRouter()
    const { t } = useLanguage()
    const searchParams = useSearchParams()
    const [tasks, setTasks] = useState(initialTasks)
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
    const [hiddenTasks, setHiddenTasks] = useState<string[]>([])

    // Live Notifications
    const { notifications: liveNotifications, refresh, markAsRead, clearAll, markAllAsRead } = useNotifications()
    const displayedNotifications = liveNotifications.length > 0 ? liveNotifications : notifications

    // Check for taskId in URL to open modal
    useEffect(() => {
        const taskId = searchParams.get('taskId')
        if (taskId) {
            setSelectedTaskId(taskId)
            setIsDetailsModalOpen(true)
        }
    }, [searchParams])

    // Auto-refresh tasks when a new notification arrives
    const lastNotificationIdRef = useRef<string | null>(null)

    useEffect(() => {
        if (liveNotifications.length > 0) {
            const latestId = liveNotifications[0].id

            // If we have a previous recorded ID, and the new latest ID is different, it means a new notification arrived
            if (lastNotificationIdRef.current && lastNotificationIdRef.current !== latestId) {
                console.log("New notification detected! Refreshing dashboard data...")
                router.refresh()
            }

            lastNotificationIdRef.current = latestId
        }
    }, [liveNotifications, router])

    const handleCloseModal = () => {
        setIsDetailsModalOpen(false)
        setSelectedTaskId(null)
        const params = new URLSearchParams(searchParams.toString())
        params.delete('taskId')
        router.replace(`/dashboard?${params.toString()}`, { scroll: false })
    }
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

    // Derived state so that details modal always receives fresh data from 'tasks'
    const selectedTask = selectedTaskId ? tasks.find((t: any) => t.id === selectedTaskId) : null

    // Action Modal State
    const [selectedActionTask, setSelectedActionTask] = useState<string | null>(null)
    const [actionType, setActionType] = useState<ActionType | null>(null)

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [taskToEdit, setTaskToEdit] = useState<any>(null) // New state for editing
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedDepartment, setSelectedDepartment] = useState('ALL')
    const [activeTab, setActiveTab] = useState<'assigned' | 'returned'>('assigned')

    useEffect(() => {
        console.log('[DEBUG] DashboardClient received new initialTasks. Count:', initialTasks.length)
        if (initialTasks.length > 0) {
            const t = initialTasks.find((t: any) => t.id === selectedTaskId)
            if (t) console.log('[DEBUG] Selected Task in new props comments:', t.comments?.length)
        }
        setTasks(initialTasks)
    }, [initialTasks, selectedTaskId])

    // Filter tasks based on search AND department
    const filteredTasks = tasks.filter((t: any) => {
        const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.description?.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesDept = selectedDepartment === 'ALL' || t.department === selectedDepartment

        return matchesSearch && matchesDept
    })

    // Total Tasks = Assigned Today (as per user request)
    const today = new Date().toDateString()

    // Filter Total Tasks to only show those CREATED today
    const tasksAssignedToday = tasks.filter((t: any) => new Date(t.createdAt).toDateString() === today).length

    // Completed = Submitted (Review) or Finished (Completed/Approved)
    // We check if status is NOT Pending/InProgress/Returned
    // AND if the "Work End Time" was today. 
    // If endTime is present, check date. If not, fallback to updatedAt?
    const doneStatuses = ['REVIEW', 'LEAD_REVIEW', 'MANAGER_REVIEW', 'APPROVED_PRODUCT', 'COMPLETED']

    const tasksCompletedToday = tasks.filter((t: any) => {
        if (!doneStatuses.includes(t.status)) return false

        // Check date. If endTime exists, use it. If not, use updatedAt.
        const completionDate = t.endTime ? new Date(t.endTime) : new Date(t.updatedAt)
        return completionDate.toDateString() === today
    }).length

    const totalTasks = tasksAssignedToday
    const progressPercentage = totalTasks > 0 ? Math.round((tasksCompletedToday / totalTasks) * 100) : 0

    const target = (dailyTarget === 0 || dailyTarget) ? dailyTarget : 5
    const dailyProgress = Math.min(Math.round((tasksCompletedToday / target) * 100), 100)
    const isOverachieving = tasksCompletedToday > target

    const handleStatusChange = async (taskId: string, newStatus: string, submissionLink?: string) => {
        setTasks(current => current.map((t: any) => {
            if (t.id === taskId) {
                return {
                    ...t,
                    status: newStatus,
                    submissionLink: submissionLink || t.submissionLink,
                    endTime: newStatus === 'COMPLETED' ? new Date().toISOString() : t.endTime
                }
            }
            return t
        }))

        const result = await updateTaskStatus(taskId, newStatus, submissionLink)

        if (result.error) {
            alert(t('dashboard.updateError'))
            router.refresh()
        } else {
            router.refresh()
        }
    }

    const handleActionTrigger = (taskId: string, type: 'EDIT' | ActionType) => { // Extended type
        if (type === 'EDIT') {
            const task = tasks.find((t: any) => t.id === taskId)
            if (task) {
                setTaskToEdit(task)
                setIsCreateModalOpen(true)
            }
        } else {
            setSelectedActionTask(taskId)
            setActionType(type as ActionType)
        }
    }

    const handleActionConfirm = async (data: any) => {
        if (!selectedActionTask || !actionType) return

        if (actionType === 'REQUEST_CHANGES' || actionType === 'REQUEST_EDIT') {
            if (actionType === 'REQUEST_CHANGES') {
                // Use specific return action for notifications
                const { returnTask } = await import('@/actions/task')
                await returnTask(selectedActionTask, data.comment)

                setTasks(current => current.map((t: any) =>
                    t.id === selectedActionTask ? { ...t, status: 'EDITS_REQUESTED' } : t
                ))
                router.refresh()
            } else {
                await handleStatusChange(selectedActionTask, 'EDITS_REQUESTED')
                if (data.comment) {
                    await addComment(selectedActionTask, data.comment)
                }
            }
        }
        else if (actionType === 'DELAY') {
            setTasks(current => current.map((t: any) =>
                t.id === selectedActionTask ? { ...t, dueDate: data.date } : t
            ))
            await delayTask(selectedActionTask, data.date)
            router.refresh()
        }
        else if (actionType === 'DELETE') {
            // New DELETE handling
            const { deleteTask } = await import('@/actions/task')
            const result = await deleteTask(selectedActionTask)

            if (result.success) {
                // Optimistic removal
                setTasks(current => current.filter((t: any) => t.id !== selectedActionTask))
                router.refresh()
            } else {
                alert(result.error || t('dashboard.deleteError'))
            }
        }

        setSelectedActionTask(null)
        setActionType(null)
    }

    const handleShowDetails = (task: any) => {
        setSelectedTaskId(task.id)
        setIsDetailsModalOpen(true)
    }

    // Grouping Logic for Managers
    const renderTasks = () => {
        if (filteredTasks.length === 0) {
            if (filteredTasks.length === 0) {
                return (
                    <p className="text-slate-500 text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                        {t('dashboard.noSearchMatches')}
                    </p>
                )
            }
        }

        if (userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') {
            // Group by Department
            const grouped = filteredTasks.reduce((acc: any, task: any) => {
                const dept = task.department || 'General'
                if (!acc[dept]) acc[dept] = []
                acc[dept].push(task)
                return acc
            }, {})

            return Object.keys(grouped).map(dept => {
                let deptLabel = dept.replace(/_/g, ' ')
                if (dept === 'SHARII_WRITING') deptLabel = t('dept.shariiWriting')
                else if (dept === 'CONTENT_WRITING') deptLabel = t('dept.contentWriting')
                else if (dept === 'AI_VIDEO_PRODUCTION') deptLabel = t('dept.aiVideoProduction')
                else if (dept === 'MONTAGE') deptLabel = t('dept.montage')
                else if (dept === 'General') deptLabel = t('dept.general')

                return (
                    <div key={dept} className="mb-8">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 px-1 border-l-4 border-slate-900 pl-3">
                            {deptLabel}
                        </h3>
                        <div className="space-y-4">
                            {grouped[dept].map((task: any) => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    userRole={userRole as any}
                                    onComplete={() => { }}
                                    onStatusChange={handleStatusChange}
                                    onAction={handleActionTrigger}
                                    onShowDetails={() => handleShowDetails(task)}
                                />
                            ))}
                        </div>
                    </div>
                )
            })
        }

        // Default List (Member View)
        // Split into "Assigned" and "Returned" tabs
        const assignedTasks = filteredTasks.filter((t: any) => t.status !== 'EDITS_REQUESTED')
        const returnedTasks = filteredTasks.filter((t: any) => t.status === 'EDITS_REQUESTED')

        return (
            <div className="space-y-6">
                {/* Tabs */}
                <div className="flex border-b border-slate-200">
                    <button
                        onClick={() => setActiveTab('assigned')}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'assigned' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        {t('dashboard.assignedTasks')} ({assignedTasks.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('returned')}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'returned' ? 'border-red-500 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        {t('dashboard.returnedTasks')} ({returnedTasks.length})
                    </button>
                </div>

                <div className="space-y-4">
                    {(activeTab === 'assigned' ? assignedTasks : returnedTasks)
                        .filter((task: any) => !hiddenTasks.includes(task.id)) // Filter hidden tasks
                        .map((task: any) => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                userRole={userRole as any}
                                onComplete={() => { }}
                                onStatusChange={handleStatusChange}
                                onAction={handleActionTrigger}
                                onShowDetails={() => handleShowDetails(task)}
                                onToggleVisibility={() => {
                                    setHiddenTasks(prev => [...prev, task.id])
                                }}
                            />
                        ))}

                    {(activeTab === 'assigned' ? assignedTasks : returnedTasks).length === 0 && (
                        <p className="text-slate-500 text-center py-8">
                            {activeTab === 'assigned' ? t('dashboard.noAssigned') : t('dashboard.noReturned')}
                        </p>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {userName} <span className="text-lg font-medium text-slate-500">- {userRole.replace('_', ' ')}</span>
                    </h1>
                    <p className="text-slate-500">{t('dashboard.welcome')}</p>
                </div>
                {(userRole === 'MANAGER' || userRole === 'TEAM_LEADER' || userRole === 'SUPER_ADMIN') && (
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium shadow-sm"
                    >
                        <Plus className="w-4 h-4" />
                        {t('dashboard.newTask')}
                    </button>
                )}
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column - Main Content */}
                <div className="lg:col-span-8 space-y-8">

                    {/* Performance Chart (Member Only) */}
                    {userRole === 'MEMBER' && (
                        <div className="mb-2">
                            <PerformanceChart tasks={tasks} dailyTarget={dailyTarget || 5} />
                        </div>
                    )}

                    {/* Stats Overview */}
                    {userRole !== 'SUPER_ADMIN' && (
                        <div className={`grid grid-cols-1 sm:grid-cols-2 ${userRole === 'MANAGER' ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-5`}>
                            {userRole !== 'MANAGER' && (
                                <div className={`p-5 rounded-lg border shadow-sm transition-all duration-300 ${isOverachieving ? 'bg-amber-50 border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.5)] ring-1 ring-orange-400 animate-[pulse_3s_ease-in-out_infinite]' : 'bg-white border-slate-200'}`}>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p-2 rounded-md ${isOverachieving ? 'bg-amber-100' : 'bg-purple-50'}`}>
                                            <BarChart3 className={`w-5 h-5 ${isOverachieving ? 'text-amber-600' : 'text-purple-600'}`} />
                                        </div>
                                        <span className={`text-sm font-medium ${isOverachieving ? 'text-amber-700' : 'text-slate-600'}`}>{t('dashboard.dailyTarget')}</span>
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <p className={`text-3xl font-bold pl-1 ${isOverachieving ? 'text-amber-700' : 'text-slate-900'}`}>{tasksCompletedToday}<span className="text-lg text-slate-400 font-normal">/{target}</span></p>
                                    </div>
                                    <div className={`w-full h-1.5 rounded-full mt-3 ${isOverachieving ? 'bg-orange-200/30' : 'bg-slate-100'}`}>
                                        <div className={`h-1.5 rounded-full ${isOverachieving ? 'bg-gradient-to-r from-orange-400 to-red-500 shadow-[0_0_10px_rgba(249,115,22,0.8)]' : 'bg-purple-600'}`} style={{ width: `${dailyProgress}%` }}></div>
                                    </div>
                                    {isOverachieving && (
                                        <div className="absolute inset-0 pointer-events-none rounded-lg overflow-hidden">
                                            <div className="absolute -bottom-4 left-0 right-0 h-10 animate-fire bg-gradient-to-t from-orange-500/20 to-transparent blur-md"></div>
                                        </div>
                                    )}
                                    {isOverachieving && <p className="text-xs text-amber-600 mt-2 font-semibold flex items-center gap-1 animate-bounce relative z-10">🔥 {t('dashboard.overachieving')}</p>}
                                </div>
                            )}

                            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-blue-50 rounded-md">
                                        <CheckSquare className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <span className="text-sm font-medium text-slate-600">{t('dashboard.assignedToday')}</span>
                                </div>
                                <p className="text-3xl font-bold text-slate-900 pl-1">{totalTasks}</p>
                            </div>

                            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-emerald-50 rounded-md">
                                        <CheckSquare className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <span className="text-sm font-medium text-slate-600">{t('dashboard.finishedToday')}</span>
                                </div>
                                <p className="text-3xl font-bold text-slate-900 pl-1">{tasksCompletedToday}</p>
                            </div>

                            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-indigo-50 rounded-md">
                                        <BarChart3 className="w-5 h-5 text-indigo-600" />
                                    </div>
                                    <span className="text-sm font-medium text-slate-600">{t('dashboard.completion')}</span>
                                </div>
                                <div className="flex items-end gap-2">
                                    <p className="text-3xl font-bold text-slate-900 pl-1">{progressPercentage}%</p>
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full mb-2 ml-2 overflow-hidden">
                                        <div className={`h-1.5 rounded-full ${progressPercentage > 100 ? 'bg-amber-500' : 'bg-indigo-600'}`} style={{ width: `${Math.min(progressPercentage, 100)}%` }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tasks List */}
                    <div>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                            <h2 className="text-xl font-bold text-slate-900">
                                {t('dashboard.assignedTasks')} <span className="text-slate-400 font-normal">({filteredTasks.length})</span>
                            </h2>

                            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                                {/* Department Filter for Managers */}
                                {(userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') && (
                                    <div className="relative">
                                        <select
                                            value={selectedDepartment}
                                            onChange={(e) => setSelectedDepartment(e.target.value)}
                                            className="w-full sm:w-48 pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="ALL">{t('dashboard.allDepartments')}</option>
                                            <option value="SHARII_WRITING">{t('dept.shariiWriting')}</option>
                                            <option value="CONTENT_WRITING">{t('dept.contentWriting')}</option>
                                            <option value="AI_VIDEO_PRODUCTION">{t('dept.aiVideoProduction')}</option>
                                            <option value="MONTAGE">{t('dept.montage')}</option>
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>
                                )}

                                <div className="relative w-full sm:w-auto">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder={t('dashboard.searchTasks')}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full sm:w-64 pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all"
                                    />
                                </div>

                                {/* Restore Hidden Tasks */}
                                {hiddenTasks.length > 0 && (
                                    <div className="relative group">
                                        <button className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm transition-colors">
                                            <EyeOff className="w-4 h-4" />
                                            <span className="hidden sm:inline">{t('dashboard.hidden')} ({hiddenTasks.length})</span>
                                        </button>
                                        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-slate-200 hidden group-hover:block z-50 p-2">
                                            <p className="text-xs font-semibold text-slate-500 mb-2 px-2">{t('dashboard.hiddenTasks')}</p>
                                            <div className="space-y-1 max-h-48 overflow-y-auto">
                                                {tasks.filter((t: any) => hiddenTasks.includes(t.id)).map((t: any) => (
                                                    <div key={t.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded text-sm group/item">
                                                        <span className="truncate flex-1 text-slate-700">{t.title}</span>
                                                        <button
                                                            onClick={() => setHiddenTasks(prev => prev.filter(id => id !== t.id))}
                                                            className="text-slate-400 hover:text-blue-600 p-1"
                                                            title="Restore"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                            {hiddenTasks.length > 0 && (
                                                <button
                                                    onClick={() => setHiddenTasks([])}
                                                    className="w-full text-center text-xs text-blue-600 hover:text-blue-700 font-medium mt-2 pt-2 border-t border-slate-100"
                                                >
                                                    {t('dashboard.restoreAll')}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {renderTasks()}
                    </div>
                </div>

                {/* Right Column - Sidebar */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="sticky top-8">
                        <NotificationBar
                            notifications={displayedNotifications}
                            onMarkAsRead={(id) => {
                                // Find notification to get taskId
                                const n = displayedNotifications.find(n => n.id === id)
                                markAsRead(id, n?.taskId)
                            }}
                            onClearAll={clearAll}
                            onMarkAllAsRead={markAllAsRead}
                        />
                    </div>
                </div>
            </div>

            {
                isCreateModalOpen && (
                    <CreateTaskModal
                        onClose={() => {
                            setIsCreateModalOpen(false)
                            setTaskToEdit(null)
                            router.refresh()
                        }}
                        users={users}
                        userRole={userRole}
                        userDepartment={userDepartment}
                        taskToEdit={taskToEdit}
                    />
                )
            }

            {
                isDetailsModalOpen && selectedTask && (
                    <TaskDetailsModal
                        task={selectedTask}
                        onClose={handleCloseModal}
                    />
                )
            }

            {
                selectedActionTask && actionType && (
                    <ActionModal
                        type={actionType}
                        onClose={() => { setSelectedActionTask(null); setActionType(null) }}
                        onConfirm={handleActionConfirm}
                    />
                )
            }
        </div >
    )
}
