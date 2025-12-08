import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getUsers } from '@/actions/users'
import UserManagementClient from './UserManagementClient'
import { UserPlus } from 'lucide-react'

export default async function UserManagementPage() {
    const session = await getSession()

    if (!session || (session.role !== 'SUPER_ADMIN' && session.role !== 'MANAGER')) {
        redirect('/dashboard')
    }

    const { data: users } = await getUsers()

    return (
        <div>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
                    <p className="text-slate-500">Manage system access, roles, and credentials.</p>
                </div>
                {/* 
                  Note: Creation is handled via the separate Create User Modal logic or a dedicated button if needed. 
                  For now, we focus on managing existing. Currently sidebar "Create User" might be used or we can adding one here later.
                */}
            </div>

            <UserManagementClient users={users || []} currentUserRole={session.role} />
        </div>
    )
}
