'use client'

import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import { createTask } from '@/actions/task'

import { updateTaskDetails } from '@/actions/task'

import { useLanguage } from '@/components/LanguageContext'

export function CreateTaskModal({ onClose, users, userRole, userDepartment, taskToEdit }: {
    onClose: () => void,
    users: any[],
    userRole: string,
    userDepartment?: string,
    taskToEdit?: any
}) {
    const [loading, setLoading] = useState(false)
    const isEdit = !!taskToEdit
    const { t } = useLanguage()

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-lg shadow-xl animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-900">{isEdit ? t('modal.editTask') : t('modal.createTask')}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>

                <form action={async (formData) => {
                    setLoading(true)
                    let res
                    if (isEdit) {
                        res = await updateTaskDetails(taskToEdit.id, formData)
                    } else {
                        res = await createTask(formData)
                    }

                    setLoading(false)
                    if (res.error) {
                        alert(res.error)
                    } else {
                        onClose()
                    }
                }} className="p-6 space-y-4">

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">{t('modal.title')}</label>
                        <input
                            name="title"
                            defaultValue={taskToEdit?.title}
                            required
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">{t('modal.description')}</label>
                        <textarea
                            name="description"
                            defaultValue={taskToEdit?.description}
                            required
                            rows={3}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {userRole !== 'TEAM_LEADER' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">{t('modal.department')}</label>
                                <select
                                    name="department"
                                    defaultValue={taskToEdit?.department || 'SHARII_WRITING'}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="SHARII_WRITING">{t('dept.shariiWriting')}</option>
                                    <option value="CONTENT_WRITING">{t('dept.contentWriting')}</option>
                                    <option value="AI_VIDEO_PRODUCTION">{t('dept.aiVideoProduction')}</option>
                                    <option value="MONTAGE">{t('dept.montage')}</option>
                                </select>
                            </div>
                        )}
                        {userRole === 'TEAM_LEADER' && (
                            <input
                                name="department"
                                type="hidden"
                                value={userDepartment || 'SHARII_WRITING'}
                            />
                        )}
                        <div className={userRole === 'TEAM_LEADER' ? 'col-span-2' : ''}>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t('modal.dueDate')}</label>
                            <input
                                type="date"
                                name="dueDate"
                                required
                                defaultValue={taskToEdit?.dueDate ? new Date(taskToEdit.dueDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                                min={new Date().toISOString().split('T')[0]}
                                onChange={(e) => {
                                    if (!e.target.value) return
                                    const d = new Date(e.target.value)
                                    // Use getUTCDay() because input date strings verify as UTC midnight
                                    const day = d.getUTCDay()
                                    // Friday=5, Saturday=6
                                    if (day === 5 || day === 6) {
                                        alert(t('modal.weekendError') || "Friday and Saturday are official vacations. Please select a working day.")
                                        e.target.value = ""
                                    }
                                }}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                suppressHydrationWarning
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">{t('modal.assignTo')}</label>
                        <select
                            name="assigneeId"
                            required
                            defaultValue={taskToEdit?.assigneeId || ''}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            {users.map((u: any) => {
                                const role = t(`roles.${u.role}`) || u.role.replace('_', ' ')
                                const dept = u.department ? (t(`dept.${u.department}`) || u.department.replace(/_/g, ' ')) : t('modal.noDept')
                                return (
                                    <option key={u.id} value={u.id}>
                                        {u.name} {userRole === 'MANAGER' || userRole === 'SUPER_ADMIN' ?
                                            `(${role} - ${dept})`
                                            : ''}
                                    </option>
                                )
                            })}
                        </select>
                    </div>

                    {/* Hidden field for creator */}
                    <input type="hidden" name="createdById" value={taskToEdit?.createdById || users[0]?.id || ''} />

                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 font-medium text-sm hover:bg-slate-50 rounded-lg">
                            {t('modal.cancel')}
                        </button>
                        <button disabled={loading} className="px-4 py-2 bg-slate-900 text-white font-medium text-sm rounded-lg hover:bg-slate-800 disabled:opacity-50">
                            {loading ? t('modal.saving') : isEdit ? t('modal.save') : t('modal.create')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
