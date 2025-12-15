'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { getNotifications } from '@/actions/notifications'
import { useRouter } from 'next/navigation'

interface Notification {
    id: string
    message: string
    isRead: boolean
    createdAt: Date
    taskId?: string | null
}

interface NotificationContextType {
    notifications: Notification[]
    unreadCount: number
    refresh: () => Promise<void>
    markAsRead: (id: string, taskId?: string | null) => Promise<void>
    clearAll: () => Promise<void>
    markAllAsRead: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)
    const router = useRouter()

    const refresh = async () => {
        try {
            const data = await getNotifications()
            setNotifications(data.notifications)
            setUnreadCount(data.unreadCount)
        } catch (error) {
            console.error("Failed to fetch notifications", error)
        }
    }

    const markAsRead = async (id: string, taskId?: string | null) => {
        // Optimistic Update
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
        setUnreadCount(prev => Math.max(0, prev - 1))

        // Navigation if taskId is present
        if (taskId) {
            router.push(`/dashboard?taskId=${taskId}`)
        }

        // Server Action (fire and forget)
        try {
            const { markAsRead } = await import('@/actions/notifications')
            await markAsRead(id)
        } catch (error) {
            console.error("Failed to mark as read", error)
        }
    }

    const clearAll = async () => {
        // Optimistic
        setNotifications([])
        setUnreadCount(0)

        try {
            const { clearAllNotifications } = await import('@/actions/notifications')
            await clearAllNotifications()
        } catch (error) {
            console.error("Failed to clear notifications", error)
        }
    }

    const markAllAsRead = async () => {
        // Optimistic
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
        setUnreadCount(0)

        try {
            const { markAllAsRead } = await import('@/actions/notifications')
            await markAllAsRead()
        } catch (error) {
            console.error("Failed to mark all as read", error)
        }
    }

    // Poll every 5 seconds for better responsiveness
    useEffect(() => {
        refresh() // Initial fetch
        const interval = setInterval(refresh, 5000)
        return () => clearInterval(interval)
    }, [])

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, refresh, markAsRead, clearAll, markAllAsRead }}>
            {children}
        </NotificationContext.Provider>
    )
}

export function useNotifications() {
    const context = useContext(NotificationContext)
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider')
    }
    return context
}
