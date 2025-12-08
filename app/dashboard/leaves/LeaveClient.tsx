'use client'

import { useState } from 'react'
import { Calendar, CheckCircle2, XCircle, Clock, Plus, User } from 'lucide-react'
import { applyLeave, updateLeaveStatus } from '@/actions/leave'

interface LeaveClientProps {
    userRole: string
    userId: string
    initialLeaves: any[]
}

export default function LeaveClient({ userRole, userId, initialLeaves }: LeaveClientProps) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    async function handleApply(formData: FormData) {
        setLoading(true)
        formData.append('userId', userId) // Secure? Ideally logic is server-side via session, but for now passing ID

        await applyLeave(formData)
        setLoading(false)
        setIsModalOpen(false)
    }

    async function handleStatus(id: string, status: 'APPROVED' | 'REJECTED') {
        if (!confirm(`Are you sure you want to ${status.toLowerCase()} this request?`)) return
        await updateLeaveStatus(id, status)
    }

    return (
        <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex justify-end">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Apply for Leave
                </button>
            </div>

            {/* Leaves List */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">Employee</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Dates</th>
                                <th className="px-6 py-4">Reason</th>
                                <th className="px-6 py-4">Status</th>
                                {(userRole !== 'MEMBER') && <th className="px-6 py-4 text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {initialLeaves.map((leave) => (
                                <tr key={leave.id} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs">
                                            {leave.user.name.charAt(0)}
                                        </div>
                                        {leave.user.name}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${leave.type === 'ANNUAL' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                                            }`}>
                                            {leave.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">
                                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 max-w-xs truncate" title={leave.reason}>
                                        {leave.reason || '-'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`flex items-center gap-1.5 w-fit px-2.5 py-0.5 rounded-full text-xs font-medium border ${leave.status === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200' :
                                                leave.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-200' :
                                                    'bg-amber-50 text-amber-700 border-amber-200'
                                            }`}>
                                            {leave.status === 'APPROVED' && <CheckCircle2 className="w-3 h-3" />}
                                            {leave.status === 'REJECTED' && <XCircle className="w-3 h-3" />}
                                            {leave.status === 'PENDING' && <Clock className="w-3 h-3" />}
                                            {leave.status}
                                        </span>
                                    </td>
                                    {(userRole !== 'MEMBER') && leave.status === 'PENDING' && (
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleStatus(leave.id, 'APPROVED')} className="p-1 text-green-600 hover:bg-green-50 rounded"><CheckCircle2 className="w-5 h-5" /></button>
                                                <button onClick={() => handleStatus(leave.id, 'REJECTED')} className="p-1 text-red-600 hover:bg-red-50 rounded"><XCircle className="w-5 h-5" /></button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {initialLeaves.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                        No leave requests found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Apply Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-6 border-b border-slate-100">
                            <h2 className="text-xl font-bold text-slate-900">Apply for Leave</h2>
                        </div>
                        <form action={handleApply} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Leave Type</label>
                                <select name="type" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10 outline-none">
                                    <option value="CASUAL">Casual Leave</option>
                                    <option value="ANNUAL">Annual Leave</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                    <input name="startDate" type="date" required className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                                    <input name="endDate" type="date" required className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
                                <textarea name="reason" rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10 outline-none" placeholder="Reason for leave..."></textarea>
                            </div>
                            <div className="pt-2 flex gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium">Cancel</button>
                                <button type="submit" disabled={loading} className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium disabled:opacity-70">
                                    {loading ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
