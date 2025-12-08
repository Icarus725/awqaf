'use client'

import { X, Calendar, User, Clock, Link as LinkIcon, Building } from 'lucide-react'
import { useState } from 'react'

interface TaskDetailsModalProps {
    task: any
    onClose: () => void
}

export default function TaskDetailsModal({ task, onClose }: TaskDetailsModalProps) {
    if (!task) return null

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 leading-tight">{task.title}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${task.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                task.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                    'bg-slate-100 text-slate-700 border-slate-200'
                                }`}>
                                {task.status.replace('_', ' ')}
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
                        <h3 className="text-sm font-medium text-slate-900 mb-2">Description</h3>
                        <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                            {task.description || 'No description provided.'}
                        </p>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Assignment</h3>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 font-medium">
                                        {task.assignee?.name?.charAt(0) || <User className="w-4 h-4" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-900">{task.assignee?.name || 'Unassigned'}</p>
                                        <p className="text-xs text-slate-500">Assignee</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Department</h3>
                                <div className="flex items-center gap-2 text-sm text-slate-600 p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <Building className="w-4 h-4" />
                                    <span>{task.department ? task.department.replace('_', ' ') : 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Timeline</h3>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <Calendar className="w-4 h-4 text-slate-400" />
                                        <span className="flex-1">Due Date:</span>
                                        <span className="font-medium text-slate-900">{new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                    {task.startTime && (
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            <span className="flex-1">Started:</span>
                                            <span className="font-medium text-slate-900">{new Date(task.startTime).toLocaleString()}</span>
                                        </div>
                                    )}
                                    {task.endTime && (
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            <span className="flex-1">Completed:</span>
                                            <span className="font-medium text-slate-900">{new Date(task.endTime).toLocaleString()}</span>
                                        </div>
                                    )}
                                    {task.duration && (
                                        <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100 mt-2">
                                            <Clock className="w-4 h-4 text-blue-500" />
                                            <span className="flex-1 font-medium text-slate-700">Total Duration:</span>
                                            <span className="font-bold text-slate-900">
                                                {Math.floor(task.duration / 60)}h {task.duration % 60}m
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submission Link */}
                    {task.submissionLink && (
                        <div>
                            <h3 className="text-sm font-medium text-slate-900 mb-2">Submission</h3>
                            <div className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => window.open(task.submissionLink, '_blank')}>
                                <LinkIcon className="w-4 h-4" />
                                <span className="text-sm font-medium truncate">{task.submissionLink}</span>
                            </div>
                        </div>
                    )}

                    {/* Additional Metadata: Assigner & Date */}
                    <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-slate-500 block text-xs uppercase tracking-wider font-semibold mb-1">Assigned By</span>
                            <div className="flex items-center gap-2 text-slate-700 font-medium">
                                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-500">
                                    {task.createdBy?.name?.charAt(0) || '?'}
                                </div>
                                {task.createdBy?.name || 'Unknown'}
                            </div>
                        </div>
                        <div>
                            <span className="text-slate-500 block text-xs uppercase tracking-wider font-semibold mb-1">Assigned On</span>
                            <div className="text-slate-700 font-medium">
                                {new Date(task.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors shadow-sm">
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}
