'use client'

import { useState } from 'react'
import { Pencil, Trash2, Eye, EyeOff, Shield, User, Key, Building, UserPlus } from 'lucide-react'
import { updateUser, deleteUser } from '@/actions/users'
import { useRouter } from 'next/navigation'
import CreateUserModal from '@/components/CreateUserModal'
import { useLanguage } from '@/components/LanguageContext'

export default function UserManagementClient({ users, currentUserRole }: { users: any[], currentUserRole: string }) {
    const router = useRouter()
    const { t } = useLanguage()
    const [editingUser, setEditingUser] = useState<any>(null)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [userToDelete, setUserToDelete] = useState<string | null>(null)
    const [showPassword, setShowPassword] = useState<{ [key: string]: boolean }>({})

    const [isLoading, setIsLoading] = useState(false)

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: '',
        role: '',
        department: '',
        dailyTarget: 5
    })

    const handleEditClick = (user: any) => {
        setEditingUser(user)
        setFormData({
            name: user.name,
            username: user.username,
            password: user.password, // Plain text as per request
            role: user.role,
            department: user.department || '',
            dailyTarget: user.dailyTarget
        })
    }

    const handleDeleteClick = (id: string) => {
        setUserToDelete(id)
        setIsDeleteModalOpen(true)
    }

    const togglePassword = (id: string) => {
        setShowPassword(prev => ({ ...prev, [id]: !prev[id] }))
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingUser) return

        setIsLoading(true)
        const res = await updateUser(editingUser.id, formData)
        setIsLoading(false)

        if (res.success) {
            setEditingUser(null)
            router.refresh()
        } else {
            alert(t('users.action.updateError'))
        }
    }

    const handleConfirmDelete = async () => {
        if (!userToDelete) return

        setIsLoading(true)
        const res = await deleteUser(userToDelete)
        setIsLoading(false)

        if (res.success) {
            setIsDeleteModalOpen(false)
            setUserToDelete(null)
            router.refresh()
        } else {
            alert(t('users.action.deleteError'))
        }
    }

    // Role Colors
    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'SUPER_ADMIN': return 'bg-purple-100 text-purple-700 border-purple-200'
            case 'MANAGER': return 'bg-blue-100 text-blue-700 border-blue-200'
            case 'TEAM_LEADER': return 'bg-amber-100 text-amber-700 border-amber-200'
            default: return 'bg-slate-100 text-slate-600 border-slate-200'
        }
    }

    // Maps role to translated string
    const getRoleTranslation = (role: string) => {
        switch (role) {
            case 'SUPER_ADMIN': return t('role.superAdmin');
            case 'MANAGER': return t('role.manager');
            case 'TEAM_LEADER': return t('role.teamLeader');
            case 'MEMBER': return t('role.member');
            default: return role.replace('_', ' ');
        }
    }

    // Helper to translate departments
    const getDepartmentTranslation = (dept: string | null) => {
        if (!dept) return '-';
        switch (dept) {
            case 'SHARII_WRITING': return t('dept.shariiWriting');
            case 'CONTENT_WRITING': return t('dept.contentWriting');
            case 'AI_VIDEO_PRODUCTION': return t('dept.aiVideoProduction');
            case 'MONTAGE': return t('dept.montage');
            default: return dept.replace(/_/g, ' ').toLowerCase();
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                {(currentUserRole === 'SUPER_ADMIN' || currentUserRole === 'MANAGER') && (
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium shadow-sm"
                    >
                        <UserPlus className="w-4 h-4" />
                        {t('users.addUser')}
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                                <th className="p-4">{t('users.table.user')}</th>
                                <th className="p-4">{t('users.table.role')}</th>
                                <th className="p-4">{t('users.table.department')}</th>
                                {currentUserRole === 'SUPER_ADMIN' && <th className="p-4">{t('users.table.credentials')}</th>}
                                <th className="p-4 text-center">{t('users.table.target')}</th>
                                {currentUserRole === 'SUPER_ADMIN' && <th className="p-4 text-right">{t('users.table.actions')}</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-slate-900">{user.name}</div>
                                                <div className="text-xs text-slate-400">@{user.username}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleBadge(user.role)}`}>
                                            {getRoleTranslation(user.role)}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="text-sm text-slate-600 capitalize">
                                            {getDepartmentTranslation(user.department)}
                                        </div>
                                    </td>
                                    {currentUserRole === 'SUPER_ADMIN' && (
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 group/pass">
                                                <div className="font-mono text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded border border-slate-200 min-w-[120px]">
                                                    {showPassword[user.id] ? user.password : '••••••••'}
                                                </div>
                                                <button
                                                    onClick={() => togglePassword(user.id)}
                                                    className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
                                                >
                                                    {showPassword[user.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                    <td className="p-4 text-center">
                                        <span className="font-medium text-slate-700">{user.dailyTarget}</span>
                                    </td>
                                    {(currentUserRole === 'SUPER_ADMIN' || currentUserRole === 'MANAGER') && (
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleEditClick(user)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors tooltip"
                                                    title={t('users.editTitle')}
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteClick(user.id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors tooltip"
                                                    title={t('users.deleteTitle')}
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-500">
                                        {t('users.noUsers')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create User Modal */}
            {isCreateModalOpen && (
                <CreateUserModal onClose={() => {
                    setIsCreateModalOpen(false)
                    router.refresh()
                }} />
            )}

            {/* Edit Modal */}
            {editingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-slate-800">{t('users.editTitle')}</h3>
                            <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600">&times;</button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.fullName')}</label>
                                    <input
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.username')}</label>
                                    <input
                                        value={formData.username}
                                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{t('userModal.password')}</label>
                                <div className="relative">
                                    <input
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        type="text"
                                        className="w-full pl-10 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm font-mono"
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
                                    onClick={() => setEditingUser(null)}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    {t('action.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {isLoading ? t('modal.saving') : t('modal.save')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden p-6 text-center">
                        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 size={24} />
                        </div>
                        <h3 className="font-bold text-lg text-slate-800 mb-2">{t('users.deleteTitle')}</h3>
                        <p className="text-slate-500 text-sm mb-6">
                            {t('users.deleteConfirm')}
                        </p>
                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                {t('action.cancel')}
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
                            >
                                {isLoading ? t('users.action.deleting') : t('users.action.delete')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
