'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X, Loader2, ArrowRight, User, FileText } from 'lucide-react'
import { searchGlobal, SearchResult } from '@/actions/search'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/LanguageContext'

export default function GlobalSearch() {
    const router = useRouter()
    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<SearchResult[]>([])
    const [loading, setLoading] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const { t } = useLanguage()

    // Toggle with Keyboard Shortcut
    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            // Trigger on Ctrl + Shift (Left or Right)
            // Strict check: Ctrl must be pressed, Shift must be pressed.
            // explicitly exclude metaKey to avoid Windows+Shift triggering it.
            if ((e.key === 'Shift' && e.ctrlKey && !e.metaKey) ||
                (e.key === 'Control' && e.shiftKey && !e.metaKey)) {
                e.preventDefault()
                setIsOpen((open) => !open)
            }
        }
        document.addEventListener('keydown', down)
        return () => document.removeEventListener('keydown', down)
    }, [])

    // Focus input when opened
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100)
        }
    }, [isOpen])

    // Search Logic with Debounce
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 2) {
                setLoading(true)
                try {
                    const data = await searchGlobal(query)
                    setResults(data)
                } catch (error) {
                    console.error("Search error", error)
                } finally {
                    setLoading(false)
                }
            } else {
                setResults([])
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [query])

    const handleSelect = (url: string) => {
        router.push(url)
        setIsOpen(false)
        setQuery('')
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] px-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={() => setIsOpen(false)}
            />

            {/* Modal */}
            <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Search Input */}
                <div className="flex items-center px-4 py-3 border-b border-slate-100">
                    <Search className="w-5 h-5 text-slate-400 mr-3" />
                    <input
                        ref={inputRef}
                        className="flex-1 bg-transparent outline-none text-slate-800 placeholder:text-slate-400 text-lg"
                        placeholder={t('search.placeholder')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <div className="flex items-center gap-2">
                        {loading && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1 hover:bg-slate-100 rounded-md text-slate-400 transition-colors"
                        >
                            <span className="sr-only">Close</span>
                            <kbd className="hidden sm:inline-block pointer-events-none h-5 select-none items-center gap-1 rounded border bg-slate-50 px-1.5 font-mono text-[10px] font-medium text-slate-500 opacity-100">
                                ESC
                            </kbd>
                        </button>
                    </div>
                </div>

                {/* Results List */}
                <div className="max-h-[60vh] overflow-y-auto p-2">
                    {results.length === 0 && query.length >= 2 && !loading && (
                        <div className="py-8 text-center text-slate-500 text-sm">
                            {t('search.noResults')} "{query}"
                        </div>
                    )}

                    {results.length === 0 && query.length < 2 && (
                        <div className="py-8 text-center text-slate-400 text-sm">
                            {t('search.startTyping')}
                        </div>
                    )}

                    {results.map((result) => (
                        <button
                            key={result.id}
                            onClick={() => handleSelect(result.url)}
                            className="w-full text-left flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group"
                        >
                            <div className={cn(
                                "mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                result.type === 'TASK' ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
                            )}>
                                {result.type === 'TASK' ? <FileText size={16} /> : <User size={16} />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                                    {result.title}
                                </h4>
                                <p className="text-xs text-slate-500 truncate">
                                    {result.subtitle}
                                </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity mt-2" />
                        </button>
                    ))}
                </div>

                {/* Footer */}
                <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between">
                    <span>{t('search.proTip')}</span>
                    <div className="flex gap-2">
                        {/* <span>Use arrows to navigate</span> */}
                        {/* <span>Enter to select</span> */}
                    </div>
                </div>
            </div>
        </div>
    )
}
