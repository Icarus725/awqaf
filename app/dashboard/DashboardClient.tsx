'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CheckSquare, BarChart3, Search, Plus } from 'lucide-react'
import TaskCard, { TaskStatus } from '@/components/TaskCard'
import NotificationBar from '@/components/NotificationBar'
import { CreateTaskModal } from '@/components/CreateTaskModal'
import TaskDetailsModal from '@/components/TaskDetailsModal'
import ActionModal, { ActionType } from '@/components/ActionModal'
import { updateTaskStatus, delayTask, addComment } from '@/actions/task'

interface DashboardClientProps {
    initialTasks: any[]
    notifications: any[]
    userRole: string
    userDepartment?: string
    users: any[]
    dailyTarget: number
}

export default function DashboardClient({ initialTasks, notifications, userRole, userDepartment, users, dailyTarget }: DashboardClientProps) {
    const router = useRouter()
    const [tasks, setTasks] = useState(initialTasks)
    const [selectedTask, setSelectedTask] = useState<any>(null)
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

    // Action Modal State
    const [selectedActionTask, setSelectedActionTask] = useState<string | null>(null)
    const [actionType, setActionType] = useState<ActionType | null>(null)

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        setTasks(initialTasks)
    }, [initialTasks])

    // Filter tasks based on search
    const filteredTasks = tasks.filter((t: any) =>
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const completedTasks = tasks.filter((t: any) => t.status === 'COMPLETED').length
    const totalTasks = tasks.length
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    // Daily Progress
    const today = new Date().toDateString()
    const tasksCompletedToday = tasks.filter((t: any) =>
        t.status === 'COMPLETED' &&
        t.endTime &&
        new Date(t.endTime).toDateString() === today
    ).length

    const target = dailyTarget || 5
    const dailyProgress = Math.min(Math.round((tasksCompletedToday / target) * 100), 100)
    const isOverachieving = tasksCompletedToday > target

    const handleStatusChange = async (taskId: string, newStatus: TaskStatus, submissionLink?: string) => {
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
            alert('Failed to update task status')
            router.refresh()
        } else {
            router.refresh()
        }
    }

    const handleActionTrigger = (taskId: string, type: ActionType) => {
        setSelectedActionTask(taskId)
        setActionType(type)
    }

    const handleActionConfirm = async (data: any) => {
        if (!selectedActionTask || !actionType) return

        if (actionType === 'REQUEST_CHANGES' || actionType === 'REQUEST_EDIT') {
            await handleStatusChange(selectedActionTask, 'EDITS_REQUESTED')

            if (data.comment) {
                await addComment(selectedActionTask, data.comment)
            }
        }
        else if (actionType === 'DELAY') {
            setTasks(current => current.map((t: any) =>
                t.id === selectedActionTask ? { ...t, dueDate: data.date } : t
            ))
            await delayTask(selectedActionTask, data.date)
            router.refresh()
        }

        setSelectedActionTask(null)
        setActionType(null)
    }

    const handleShowDetails = (task: any) => {
        setSelectedTask(task)
        setIsDetailsModalOpen(true)
    }

    // Grouping Logic for Managers
    const renderTasks = () => {
        if (filteredTasks.length === 0) {
            return (
                <p className="text-slate-500 text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No tasks found matching your search.
                </p>
            )
        }

        if (userRole === 'MANAGER' || userRole === 'SUPER_ADMIN') {
            // Group by Department
            const grouped = filteredTasks.reduce((acc: any, task: any) => {
                const dept = task.department || 'General'
                if (!acc[dept]) acc[dept] = []
                acc[dept].push(task)
                return acc
            }, {})

            return Object.keys(grouped).map(dept => (
                <div key={dept} className="mb-8">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 px-1 border-l-4 border-slate-900 pl-3">
                        {dept.replace(/_/g, ' ')}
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
            ))
        }

        // Default List
        return (
            <div className="space-y-4">
                {filteredTasks.map((task: any) => (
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
        )
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-500">Welcome back, here's your daily overview.</p>
                </div>
                {(userRole === 'MANAGER' || userRole === 'TEAM_LEADER' || userRole === 'SUPER_ADMIN') && (
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium shadow-sm"
                    >
                        <Plus className="w-4 h-4" />
                        New Task
                    </button>
                )}
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column - Main Content */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        <div className={`p-5 rounded-lg border shadow-sm ${isOverachieving ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>
                            <div className="flex items-center gap-3 mb-2">
                                <div className={`p-2 rounded-md ${isOverachieving ? 'bg-amber-100' : 'bg-purple-50'}`}>
                                    <BarChart3 className={`w-5 h-5 ${isOverachieving ? 'text-amber-600' : 'text-purple-600'}`} />
                                </div>
                                <span className={`text-sm font-medium ${isOverachieving ? 'text-amber-700' : 'text-slate-600'}`}>Daily Target</span>
                            </div>
                            <div className="flex items-end gap-2">
                                <p className={`text-3xl font-bold pl-1 ${isOverachieving ? 'text-amber-700' : 'text-slate-900'}`}>{tasksCompletedToday}<span className="text-lg text-slate-400 font-normal">/{target}</span></p>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3">
                                <div className={`h-1.5 rounded-full ${isOverachieving ? 'bg-amber-500' : 'bg-purple-600'}`} style={{ width: `${dailyProgress}%` }}></div>
                            </div>
                            {isOverachieving && <p className="text-xs text-amber-600 mt-2 font-semibold">🔥 Overachieving!</p>}
                        </div>

                        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-blue-50 rounded-md">
                                    <CheckSquare className="w-5 h-5 text-blue-600" />
                                </div>
                                <span className="text-sm font-medium text-slate-600">Total Tasks</span>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 pl-1">{totalTasks}</p>
                        </div>

                        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-emerald-50 rounded-md">
                                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                                </div>
                                <span className="text-sm font-medium text-slate-600">Completed</span>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 pl-1">{completedTasks}</p>
                        </div>

                        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-indigo-50 rounded-md">
                                    <BarChart3 className="w-5 h-5 text-indigo-600" />
                                </div>
                                <span className="text-sm font-medium text-slate-600">Completion</span>
                            </div>
                            <div className="flex items-end gap-2">
                                <p className="text-3xl font-bold text-slate-900 pl-1">{progressPercentage}%</p>
                                <div className="w-full bg-slate-100 h-1.5 rounded-full mb-2 ml-2">
                                    <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tasks List */}
                    <div>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                            <h2 className="text-xl font-bold text-slate-900">Assigned Tasks ({filteredTasks.length})</h2>

                            <div className="relative w-full sm:w-auto">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search tasks..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full sm:w-64 pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all"
                                />
                            </div>
                        </div>

                        {renderTasks()}
                    </div>
                </div>

                {/* Right Column - Sidebar */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="sticky top-8">
                        <NotificationBar
                            notifications={notifications}
                            onMarkAsRead={() => { }}
                        />
                    </div>
                </div>
            </div>

            {isCreateModalOpen && (
                <CreateTaskModal
                    onClose={() => setIsCreateModalOpen(false)}
                    users={users}
                    userRole={userRole}
                    userDepartment={userDepartment}
                />
            )}

            {isDetailsModalOpen && selectedTask && (
                <TaskDetailsModal
                    task={selectedTask}
                    onClose={() => setIsDetailsModalOpen(false)}
                />
            )}

            {selectedActionTask && actionType && (
                <ActionModal
                    type={actionType}
                    onClose={() => { setSelectedActionTask(null); setActionType(null) }}
                    onConfirm={handleActionConfirm}
                />
            )}
        </div>
    )
}
