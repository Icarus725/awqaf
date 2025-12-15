'use client'

import { Bell, Check, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/LanguageContext'

interface Notification {
    id: string
    message: string
    isRead: boolean
    createdAt: Date
}

interface NotificationBarProps {
    notifications: Notification[]
    onMarkAsRead: (id: string) => void
    onClearAll?: () => void
    onMarkAllAsRead?: () => void
}

export default function NotificationBar({ notifications, onMarkAsRead, onClearAll, onMarkAllAsRead }: NotificationBarProps) {
    const unreadCount = notifications.filter(n => !n.isRead).length
    const { t, language } = useLanguage()

    return (
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Bell className="w-4 h-4 text-slate-500" />
                    {t('notifications.title')}
                </h3>
                <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full border border-red-200">
                            {unreadCount} {t('notifications.new')}
                        </span>
                    )}

                    {unreadCount > 0 && onMarkAllAsRead && (
                        <button
                            onClick={onMarkAllAsRead}
                            className="text-[10px] uppercase font-bold text-blue-500 hover:text-blue-600 transition-colors"
                        >
                            {t('notifications.readAll')}
                        </button>
                    )}

                    {notifications.length > 0 && onClearAll && (
                        <button
                            onClick={onClearAll}
                            className="text-[10px] uppercase font-bold text-slate-400 hover:text-red-500 transition-colors"
                        >
                            {t('notifications.clearAll')}
                        </button>
                    )}
                </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">{t('notifications.noNew')}</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {notifications.map((notification) => (
                            <button
                                key={notification.id}
                                onClick={() => {
                                    // Always call handler, even if read, for navigation
                                    onMarkAsRead(notification.id)
                                }}
                                className={cn(
                                    "w-full text-left p-4 transition-colors hover:bg-slate-50",
                                    !notification.isRead ? "bg-blue-50/50" : ""
                                )}
                            >
                                <div className="flex gap-3">
                                    <div className={cn(
                                        "flex-none mt-1 w-2 h-2 rounded-full",
                                        !notification.isRead ? "bg-blue-600" : "bg-slate-300"
                                    )} />
                                    <div className="flex-1 space-y-1">
                                        <p className={cn("text-sm leading-snug", !notification.isRead ? "text-slate-900 font-medium" : "text-slate-600")}>
                                            {notification.message}
                                        </p>
                                        <p className="text-xs text-slate-400 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(notification.createdAt).toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
