'use client'

import { useState } from 'react'
import { X, Key } from 'lucide-react'
import { createUser } from '@/actions/users'
import { useLanguage } from '@/components/LanguageContext'

interface CreateUserModalProps {
    onClose: () => void
}

export default function CreateUserModal({ onClose }: CreateUserModalProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: '',
        role: 'MEMBER',
        department: '',
        dailyTarget: 5
    })
    const { t } = useLanguage()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        const res = await createUser(formData)

        setIsLoading(false)
        if (res.success) {
            onClose()
        } else {
            alert(res.error || t('userModal.createError'))
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">{t('userModal.title')}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.fullName')}</label>
                            <input
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                placeholder={t('userModal.placeholder.name')}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.username')}</label>
                            <input
                                required
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                placeholder={t('userModal.placeholder.username')}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.password')}</label>
                        <div className="relative">
                            <input
                                required
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                type="text"
                                className="w-full pl-10 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm font-mono"
                                placeholder={t('userModal.placeholder.password')}
                            />
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.role')}</label>
                            <select
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                            >
                                <option value="MEMBER">{t('role.member')}</option>
                                <option value="TEAM_LEADER">{t('role.teamLeader')}</option>
                                <option value="MANAGER">{t('role.manager')}</option>
                                <option value="SUPER_ADMIN">{t('role.superAdmin')}</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.dailyTarget')}</label>
                            <input
                                type="number"
                                required
                                min="0"
                                value={formData.dailyTarget}
                                onChange={e => {
                                    const val = parseInt(e.target.value)
                                    setFormData({ ...formData, dailyTarget: isNaN(val) ? 0 : val })
                                }}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.department')}</label>
                        <select
                            value={formData.department}
                            onChange={e => setFormData({ ...formData, department: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                        >
                            <option value="">{t('userModal.none')}</option>
                            <option value="SHARII_WRITING">{t('dept.shariiWriting')}</option>
                            <option value="CONTENT_WRITING">{t('dept.contentWriting')}</option>
                            <option value="AI_VIDEO_PRODUCTION">{t('dept.aiVideoProduction')}</option>
                            <option value="MONTAGE">{t('dept.montage')}</option>
                        </select>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            {t('action.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                        >
                            {isLoading ? t('userModal.creating') : t('userModal.createUser')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
