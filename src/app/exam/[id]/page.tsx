'use client'

import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import {
    Clock,
    ChevronLeft,
    ChevronRight,
    Flag,
    Send,
    Maximize2,
    Minimize2,
    GripHorizontal
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useQuestionStore } from '@/hooks/use-question-store'
import { motion, AnimatePresence } from 'framer-motion'

export default function ExamSessionPage() {
    const { questions } = useQuestionStore()
    const [currentIdx, setCurrentIdx] = useState(0)
    const [timeLeft, setTimeLeft] = useState(2400) // 40 minutes
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const [showOptical, setShowOptical] = useState(true)

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60)
        const s = seconds % 60
        return `${m}:${s < 10 ? '0' : ''}${s}`
    }

    const currentQuestion = questions[currentIdx]

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col">
            {/* Header with Timer */}
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
                <div className="flex items-center gap-4">
                    <h2 className="font-bold text-lg hidden md:block">Matematik Deneme Sınavı</h2>
                    <div className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        Soru {currentIdx + 1} / {questions.length}
                    </div>
                </div>

                <div className={cn(
                    "flex items-center gap-3 px-6 py-2 rounded-full font-black tabular-nums transition-colors shadow-inner",
                    timeLeft < 300 ? "bg-red-50 text-red-600 animate-pulse" : "bg-slate-900 text-white"
                )}>
                    <Clock className="w-5 h-5" />
                    <span className="text-xl">{formatTime(timeLeft)}</span>
                </div>

                <button className="bg-primary text-white px-6 py-2 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
                    Sınavı Bitir
                </button>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Question Viewer */}
                <div className="lg:col-span-12 space-y-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIdx}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <Card className="p-8 md:p-12 rounded-3xl min-h-[500px] shadow-xl border-none ring-1 ring-slate-200">
                                {currentQuestion ? (
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-4 border-b pb-4">
                                            <span className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl shadow-lg shadow-primary/20">
                                                {currentIdx + 1}
                                            </span>
                                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                <div className={(() => {
                                                    const pct = Math.round(((currentIdx + 1) / Math.max(1, questions.length)) * 100)
                                                    const buckets = [8, 17, 25, 33, 42, 50, 58, 67, 75, 83, 92, 100]
                                                    // map to w-1/12 .. w-full
                                                    let idx = buckets.findIndex(b => pct <= b)
                                                    if (idx === -1) idx = buckets.length - 1
                                                    const classes = ['w-1/12','w-2/12','w-3/12','w-4/12','w-5/12','w-6/12','w-7/12','w-8/12','w-9/12','w-10/12','w-11/12','w-full']
                                                    return `h-full bg-primary ${classes[idx]}`
                                                })()} />
                                                </div>
                                        </div>

                                        <div className="prose prose-slate max-w-none">
                                            {currentQuestion.imageUrl && (
                                                <img src={currentQuestion.imageUrl} className="mx-auto rounded-2xl shadow-lg border max-h-[400px] object-contain mb-8" />
                                            )}
                                            {/* Question Text Rendering here */}
                                            <h3 className="text-2xl font-medium leading-relaxed">
                                                Yukarıdaki soruya göre doğru seçeneği işaretleyiniz.
                                            </h3>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-96 text-muted-foreground gap-4">
                                        <Flag className="w-16 h-16 opacity-10" />
                                        <p>Soru yüklenemedi.</p>
                                    </div>
                                )}
                            </Card>
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation Controls */}
                    <div className="flex items-center justify-center gap-4">
                        <button
                            disabled={currentIdx === 0}
                            onClick={() => setCurrentIdx(prev => prev - 1)}
                            className="p-4 bg-white rounded-2xl border shadow-sm hover:bg-slate-50 disabled:opacity-30 transition-all"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <div className="flex gap-1 overflow-x-auto max-w-[300px] no-scrollbar">
                            {questions.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentIdx(i)}
                                    className={cn(
                                        "w-10 h-10 shrink-0 rounded-xl text-xs font-bold transition-all border-2",
                                        currentIdx === i ? "bg-primary border-primary text-white shadow-lg" : "bg-white border-transparent hover:border-primary/20",
                                        answers[questions[i].id] && currentIdx !== i && "bg-green-100 border-green-200 text-green-700"
                                    )}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                        <button
                            disabled={currentIdx === questions.length - 1}
                            onClick={() => setCurrentIdx(prev => prev + 1)}
                            className="p-4 bg-white rounded-2xl border shadow-sm hover:bg-slate-50 disabled:opacity-30 transition-all"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </main>

            {/* DRAGGABLE OPTICAL FORM (Floating) */}
            <AnimatePresence>
                {showOptical && (
                    <motion.div
                        drag
                        dragMomentum={false}
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="fixed bottom-8 right-8 z-50 w-72 touch-none"
                    >
                        <Card className="bg-white/95 backdrop-blur shadow-2xl border-2 border-primary/20 rounded-3xl overflow-hidden ring-4 ring-white">
                            <div className="bg-primary p-3 flex items-center justify-between cursor-grab active:cursor-grabbing">
                                <div className="flex items-center gap-3">
                                    <GripHorizontal className="w-5 h-5 text-white/50" />
                                    <span className="text-white font-bold text-sm tracking-tight">Cevap Kağıdı</span>
                                </div>
                                <button onClick={() => setShowOptical(false)} className="bg-white/10 p-1 rounded-lg hover:bg-white/20">
                                    <Minimize2 className="w-4 h-4 text-white" />
                                </button>
                            </div>

                            <div className="p-4 max-h-[400px] overflow-y-auto custom-scrollbar space-y-2">
                                {questions.map((q, i) => (
                                    <div key={q.id} className={cn(
                                        "flex items-center justify-between p-2 rounded-xl transition-all",
                                        currentIdx === i ? "bg-primary/5 ring-1 ring-primary/10" : "hover:bg-slate-50"
                                    )}>
                                        <span className="text-sm font-bold opacity-40">#{i + 1}</span>
                                        <div className="flex gap-2">
                                            {['A', 'B', 'C', 'D', 'E'].map(l => (
                                                <button
                                                    key={l}
                                                    onClick={() => setAnswers({ ...answers, [q.id]: l })}
                                                    className={cn(
                                                        "w-7 h-7 rounded-full text-[10px] font-black border-2 transition-all",
                                                        answers[q.id] === l
                                                            ? "bg-slate-800 border-slate-800 text-white shadow-md animate-in zoom-in-75 duration-200"
                                                            : "bg-white border-slate-200 hover:border-primary"
                                                    )}
                                                >
                                                    {l}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-3 border-t bg-slate-50">
                                <button className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-900 transition-all flex items-center justify-center gap-2">
                                    <Send className="w-4 h-4" /> Bitir ve Gönder
                                </button>
                            </div>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {!showOptical && (
                <button
                    onClick={() => setShowOptical(true)}
                    className="fixed bottom-8 right-8 z-50 bg-primary text-white p-5 rounded-full shadow-2xl shadow-primary/40 hover:scale-110 active:scale-95 transition-all"
                >
                    <Maximize2 className="w-6 h-6" />
                </button>
            )}
        </div>
    )
}
