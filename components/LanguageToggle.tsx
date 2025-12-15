'use client'

import { useLanguage } from '@/components/LanguageContext'
import { Languages } from 'lucide-react'

export default function LanguageToggle() {
    const { language, toggleLanguage } = useLanguage()

    return (
        <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
            title={language === 'en' ? 'Switch to Arabic' : 'Switch to English'}
        >
            <Languages size={16} />
            <span>{language === 'en' ? 'العربية' : 'English'}</span>
        </button>
    )
}
