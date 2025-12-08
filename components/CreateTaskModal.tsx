'use client'

import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import { createTask } from '@/actions/task'

export function CreateTaskModal({ onClose, users, userRole, userDepartment }: {
    onClose: () => void,
    users: any[],
    userRole: string,
    userDepartment?: string
}) {
    const [loading, setLoading] = useState(false)

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-lg shadow-xl animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-900">Create New Task</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>

                <form action={async (formData) => {
                    setLoading(true)
                    await createTask(formData)
                    setLoading(false)
                    onClose()
                }} className="p-6 space-y-4">

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                        <input name="title" required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea name="description" rows={3} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                            <select name="department" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="SHARII_WRITING">Sharii Writing</option>
                                <option value="CONTENT_WRITING">Content Writing</option>
                                <option value="AI_VIDEO_PRODUCTION">AI Video</option>
                                <option value="MONTAGE">Montage</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                            <input
                                type="date"
                                name="dueDate"
                                required
                                defaultValue={new Date().toISOString().split('T')[0]}
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                suppressHydrationWarning
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Assign To</label>
                        <select name="assigneeId" required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                            {users.map((u: any) => (
                                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                            ))}
                        </select>
                    </div>

                    {/* Hidden field for creator - normally from session, but for now we might need to handle this */}
                    <input type="hidden" name="createdById" value={users[0]?.id || ''} />

                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 font-medium text-sm hover:bg-slate-50 rounded-lg">
                            Cancel
                        </button>
                        <button disabled={loading} className="px-4 py-2 bg-slate-900 text-white font-medium text-sm rounded-lg hover:bg-slate-800 disabled:opacity-50">
                            {loading ? 'Creating...' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
