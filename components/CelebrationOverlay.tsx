'use client'

import { useState, useEffect, useRef } from 'react'
import { getCelebrations } from '@/actions/celebration'
import { useLanguage } from '@/components/LanguageContext'

export default function CelebrationOverlay() {
    const [celebration, setCelebration] = useState<{ message: string, id: string } | null>(null)
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const lastCheckedRef = useRef<number>(Date.now())
    const { t } = useLanguage()

    useEffect(() => {
        // Initialize audio
        const audio = new Audio('/sounds/celebration.mp3')
        audio.volume = 0.6 // Not too loud
        audioRef.current = audio

        const interval = setInterval(async () => {
            try {
                const now = Date.now()
                // Fetch celebrations created since last check
                const newCelebrations = await getCelebrations(lastCheckedRef.current)

                if (newCelebrations && newCelebrations.length > 0) {
                    const latestMatches = newCelebrations[0]
                    setCelebration(latestMatches)

                    // Play sound
                    if (audioRef.current) {
                        audioRef.current.currentTime = 0
                        audioRef.current.play().catch(e => console.error("Audio play failed", e))
                    }

                    // Clear after 11 seconds
                    setTimeout(() => {
                        setCelebration(null)
                    }, 11000)
                }

                lastCheckedRef.current = now
            } catch (error) {
                console.error("Failed to check celebrations", error)
            }
        }, 3000) // Poll every 3 seconds for faster updates

        return () => clearInterval(interval)
    }, [])

    if (!celebration) {
        return (
            <div className="fixed bottom-4 left-4 z-50">
                <button
                    onClick={() => {
                        // Client-side test - bypass everything
                        setCelebration({
                            message: t('celebration.testMessage'),
                            id: "test-" + Date.now()
                        })
                        if (audioRef.current) {
                            audioRef.current.currentTime = 0
                            audioRef.current.play().catch(e => console.error("Audio failed", e))
                        }
                        setTimeout(() => setCelebration(null), 11000)
                    }}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm px-4 py-2 rounded-lg shadow-lg font-bold hover:scale-105 transition-transform"
                >
                    {t('celebration.test')}
                </button>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center overflow-hidden">
            {/* Chaotic Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-200" />

            {/* Confetti / floating elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 text-6xl animate-bounce delay-100 opacity-50">✨</div>
                <div className="absolute top-1/3 right-1/4 text-6xl animate-pulse delay-75 opacity-50">🔥</div>
                <div className="absolute bottom-1/4 left-1/3 text-6xl animate-[spin_3s_linear_infinite] opacity-50">💫</div>
            </div>

            {/* Gen Z / Neo-Brutalist Popup */}
            <div className="relative z-10 animate-in zoom-in-90 duration-300">
                <div className="relative transform rotate-[-2deg] hover:rotate-0 transition-transform duration-300">
                    {/* Shadow Block */}
                    <div className="absolute top-2 left-2 w-full h-full bg-black rounded-xl" />

                    {/* Main Card */}
                    <div className="relative bg-white border-4 border-black p-8 rounded-xl w-[500px] max-w-[90vw] shadow-[0_0_0_0_rgba(0,0,0,0)] overflow-hidden">
                        {/* Glitch Overlay Effect */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-yellow-500/10 pointer-events-none mix-blend-overlay" />

                        {/* Header */}
                        <div className="inline-block bg-yellow-400 border-2 border-black px-4 py-1 transform rotate-2 mb-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                            <h3 className="text-xl font-black uppercase tracking-tighter text-black">
                                {t('celebration.header')}
                            </h3>
                        </div>

                        {/* Content */}
                        <div className="space-y-4 relative">
                            <h2 className="text-5xl font-black text-black leading-tight tracking-tight drop-shadow-sm">
                                {t('celebration.title1')} <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 animate-pulse">
                                    {t('celebration.title2')}
                                </span>
                            </h2>

                            <p className="text-xl font-bold text-slate-700 bg-slate-100 p-4 rounded-lg border-2 border-black border-dashed">
                                {celebration.message}
                            </p>
                        </div>

                        {/* Footer Reactions */}
                        <div className="mt-8 flex justify-center gap-6">
                            <span className="text-5xl hover:scale-125 transition-transform cursor-default filter drop-shadow hover:rotate-12">🚀</span>
                            <span className="text-5xl hover:scale-125 transition-transform cursor-default filter drop-shadow hover:-rotate-12">💯</span>
                            <span className="text-5xl hover:scale-125 transition-transform cursor-default filter drop-shadow hover:rotate-6">💅</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
