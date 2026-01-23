'use client'

import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { ScraperUpload } from '@/components/features/question-bank/ScraperUpload'
import { CropperTool } from '@/components/features/question-bank/CropperTool'
import { QuestionEditor } from '@/components/features/question-bank/QuestionEditor'
import { useQuestionStore } from '@/hooks/use-question-store'
import {
    Plus,
    Scissors,
    Upload,
    FileEdit,
    LayoutTemplate,
    Trash2,
    ChevronDown,
    ChevronUp,
    Save,
    RotateCcw
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function QuestionBankPage() {
    const [activeTab, setActiveTab] = useState<'upload' | 'crop' | 'editor' | 'template'>('upload')
    const { questions, removeQuestion, updateQuestion, clear } = useQuestionStore()
    const [mounted, setMounted] = useState(false)

    // Avoid hydration mismatch
    useEffect(() => {
        setMounted(true)
    }, [])

    const tabs = [
        { id: 'upload', icon: Upload, label: 'Toplu Yükle (Scraper)' },
        { id: 'crop', icon: Scissors, label: 'Kırpma Aracı' },
        { id: 'editor', icon: FileEdit, label: 'Soru Editörü' },
        { id: 'template', icon: LayoutTemplate, label: 'Taslaklar' },
    ] as const

    if (!mounted) return null

    return (
        <div className="container mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Soru Havuzu</h1>
                    <p className="text-muted-foreground">Sınavınız için soruları hazırlayın, kırpın veya yazın.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary px-4 py-2 rounded-lg font-medium border border-primary/20">
                        Toplam Soru: {questions.length}
                    </div>
                    <button
                        onClick={() => { }}
                        className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-lg font-semibold shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                    >
                        <Save className="w-4 h-4" />
                        Kaydet
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Interface */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-card border shadow-sm rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl transition-all whitespace-nowrap",
                                    activeTab === tab.id
                                        ? "bg-primary text-white shadow-md"
                                        : "hover:bg-muted text-muted-foreground"
                                )}
                            >
                                <tab.icon className="w-4 h-4" />
                                <span className="font-medium">{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    <Card className="min-h-[600px] p-6 rounded-2xl border-2 shadow-sm overflow-hidden flex flex-col">
                        {activeTab === 'upload' && <ScraperUpload />}
                        {activeTab === 'crop' && <CropperTool />}
                        {activeTab === 'editor' && <QuestionEditor />}
                        {activeTab === 'template' && (
                            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4 border-2 border-dashed rounded-xl">
                                <LayoutTemplate className="w-12 h-12 opacity-20" />
                                <p className="font-medium italic">Taslak yönetimi çok yakında...</p>
                                <button onClick={clear} className="flex items-center gap-2 text-destructive hover:bg-destructive/10 px-4 py-2 rounded-lg transition-all">
                                    <Trash2 className="w-4 h-4" />
                                    Tüm Taslakları Sil
                                </button>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Question List Sidebar */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-xl flex items-center gap-2">
                            <Plus className="w-5 h-5" /> Soru Listesi
                        </h2>
                        <button onClick={() => window.location.reload()} className="p-2 hover:bg-muted rounded-full">
                            <RotateCcw className="w-4 h-4 text-muted-foreground" />
                        </button>
                    </div>

                    <div className="space-y-4 overflow-y-auto max-h-[750px] pr-2 custom-scrollbar">
                        {questions.length === 0 ? (
                            <div className="text-center py-20 border-2 border-dashed rounded-2xl text-muted-foreground bg-muted/5">
                                Henüz soru eklenmedi.<br />Yöntemlerden birini seçerek başlayın.
                            </div>
                        ) : (
                            questions.map((q, idx) => (
                                <div
                                    key={q.id}
                                    className="group bg-card border rounded-xl overflow-hidden hover:border-primary/50 hover:shadow-md transition-all animate-in fade-in slide-in-from-right-4 duration-300"
                                >
                                    <div className="relative aspect-video bg-muted flex items-center justify-center border-b overflow-hidden">
                                        {q.imageUrl ? (
                                            <img src={q.imageUrl} alt={`Soru ${q.order}`} className="max-h-full w-full object-contain" />
                                        ) : (
                                            <div className="text-xs text-muted-foreground p-4 text-center">
                                                {q.content ? "Metin tabanlı soru" : "Görsel yok"}
                                            </div>
                                        )}
                                        <div className="absolute top-2 left-2 bg-black/60 text-white px-2 py-0.5 rounded text-xs font-bold backdrop-blur">
                                            #{q.order}
                                        </div>
                                        <div className="absolute top-2 right-2 flex gap-1">
                                            <button
                                                onClick={() => removeQuestion(q.id)}
                                                className="p-1.5 bg-destructive/90 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive shadow-lg"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-3 flex items-center justify-between gap-2 bg-muted/20">
                                        <div className="flex items-center gap-2 flex-1">
                                            <select
                                                value={q.correctAnswer}
                                                onChange={(e) => updateQuestion(q.id, { correctAnswer: e.target.value })}
                                                className="flex-1 bg-white border rounded-lg px-2 py-1 text-xs font-bold shadow-sm"
                                            >
                                                <option value="">Cevap</option>
                                                {['A', 'B', 'C', 'D', 'E'].map(l => (
                                                    <option key={l} value={l}>{l}</option>
                                                ))}
                                            </select>
                                            <div className="flex items-center gap-1 bg-white border rounded-lg px-2 py-1 shadow-sm">
                                                <span className="text-[10px] text-muted-foreground font-bold">PT</span>
                                                <input
                                                    type="number"
                                                    value={q.points}
                                                    onChange={(e) => updateQuestion(q.id, { points: parseFloat(e.target.value) })}
                                                    className="w-10 bg-transparent border-none p-0 text-xs font-bold focus:ring-0"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex gap-1 shrink-0">
                                            <button className="p-1.5 border rounded-lg hover:bg-white transition-all"><ChevronUp className="w-3.5 h-3.5" /></button>
                                            <button className="p-1.5 border rounded-lg hover:bg-white transition-all"><ChevronDown className="w-3.5 h-3.5" /></button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
