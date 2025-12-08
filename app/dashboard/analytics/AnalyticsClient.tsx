'use client'

import { useState } from 'react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts'
import { Trophy, TrendingUp, Users, AlertCircle, Calendar } from 'lucide-react'

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444']

interface AnalyticsClientProps {
    stats: {
        totalTasks: number
        completedTasks: number
        pendingReview: number
        bestEmployee: any
    }
    weeklyPerformance: any[]
    memberPerformance: any[]
    taskDistribution: any[]
    tasks: any[] // All tasks for drill-down
}

export default function AnalyticsClient({ stats, weeklyPerformance, memberPerformance, taskDistribution, tasks }: AnalyticsClientProps) {
    const [timeRange, setTimeRange] = useState('weekly')
    const [selectedMemberName, setSelectedMemberName] = useState<string | null>(null)

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Performance Analytics</h1>
                    <p className="text-slate-500">Track team progress and quality metrics</p>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-lg">
                    {['daily', 'weekly', 'monthly'].map((range) => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all capitalize ${timeRange === range
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {range}
                        </button>
                    ))}
                </div>
            </div>

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <Trophy className="w-6 h-6 text-yellow-300" />
                        </div>
                        <div>
                            <p className="text-indigo-100 text-sm font-medium">Top Performer</p>
                            <h3 className="font-bold text-lg">{stats.bestEmployee?.name || 'N/A'}</h3>
                        </div>
                    </div>
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-3xl font-bold">{stats.bestEmployee?.tasks || 0}</p>
                            <p className="text-xs text-indigo-200">Tasks Completed</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-600">Total Tasks</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalTasks}</p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-amber-50 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-amber-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-600">Pending Review</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{stats.pendingReview}</p>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Weekly Progress */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-semibold text-slate-900 mb-6">Weekly Task Completion</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyPerformance}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                <Bar dataKey="completed" name="Completed" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
                                <Bar dataKey="pending" name="Pending" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-semibold text-slate-900 mb-6">Task Status Distribution</h3>
                    <div className="h-[300px] flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={taskDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {taskDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="middle" align="right" layout="vertical" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Member Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-900">Detailed Member Performance</h3>
                    <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                        Target: Daily (User Set) | Weekly (x5)
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-medium">
                            <tr>
                                <th className="px-6 py-3">Member</th>
                                <th className="px-6 py-3">Completed (Today)</th>
                                <th className="px-6 py-3">Target (Daily)</th>
                                <th className="px-6 py-3">Completed (Week)</th>
                                <th className="px-6 py-3">Target (Weekly)</th>
                                <th className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {memberPerformance.map((member) => {
                                const isDailyOver = member.tasksToday > member.dailyTarget;
                                const isWeeklyOver = member.tasksWeek > (member.dailyTarget * 5);

                                return (
                                    <tr key={member.name} className="hover:bg-slate-50/50">
                                        <td className="px-6 py-4 font-medium text-slate-900">
                                            <button
                                                onClick={() => setSelectedMemberName(member.name)}
                                                className="hover:text-blue-600 hover:underline flex items-center gap-2 text-left"
                                            >
                                                {member.name}
                                            </button>
                                        </td>

                                        {/* Daily */}
                                        <td className="px-6 py-4">
                                            <span className={`font-medium ${isDailyOver ? 'text-amber-600' : ''}`}>
                                                {member.tasksToday}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">{member.dailyTarget}</td>

                                        {/* Weekly */}
                                        <td className="px-6 py-4">
                                            <span className={`font-medium ${isWeeklyOver ? 'text-amber-600' : ''}`}>
                                                {member.tasksWeek}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">{member.dailyTarget * 5}</td>

                                        {/* Status Badge */}
                                        <td className="px-6 py-4">
                                            {(isDailyOver || isWeeklyOver) ? (
                                                <span className="px-2 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 flex w-fit items-center gap-1">
                                                    <TrendingUp className="w-3 h-3" /> Overachieving
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                                                    On Track
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Member Details Modal */}
            {selectedMemberName && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[80vh] flex flex-col animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between p-6 border-b border-slate-100">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{selectedMemberName}</h2>
                                <p className="text-slate-500 text-sm">Task History & Reports</p>
                            </div>
                            <button onClick={() => setSelectedMemberName(null)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600">
                                <span className="sr-only">Close</span>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 18 18" /></svg>
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            {(() => {
                                const memberTasks = tasks.filter((t: any) =>
                                    t.assignee?.name === selectedMemberName
                                );

                                if (memberTasks.length === 0) return <p className="text-slate-500 text-center py-8">No tasks found for this member.</p>

                                return (
                                    <div className="space-y-4">
                                        {memberTasks.map((task: any) => (
                                            <div key={task.id} className="bg-slate-50 rounded-lg p-4 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${task.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-200 text-slate-700 border-slate-300'}`}>
                                                            {task.status}
                                                        </span>
                                                        <span className="text-xs text-slate-400">{new Date(task.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                    <h3 className="font-semibold text-slate-900">{task.title}</h3>
                                                    {task.description && <p className="text-sm text-slate-600 mt-1 line-clamp-2">{task.description}</p>}
                                                    {task.submissionLink && (
                                                        <div className="mt-2 text-xs text-blue-600 truncate max-w-md">
                                                            {task.submissionLink}
                                                        </div>
                                                    )}
                                                </div>
                                                {task.submissionLink && (
                                                    <a
                                                        href={task.submissionLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="shrink-0 px-3 py-1.5 bg-blue-50 text-blue-600 text-sm font-medium rounded hover:bg-blue-100 transition-colors flex items-center gap-2"
                                                    >
                                                        View Work
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
