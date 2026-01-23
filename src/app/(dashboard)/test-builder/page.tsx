'use client'

import React, { useState, useEffect } from 'react'
import { TestLayoutConfig } from '@/components/features/test-builder/TestLayoutConfig'
import { useQuestionStore } from '@/hooks/use-question-store'
import { useTestStore } from '@/hooks/use-test-store'
import {
    FileText,
    Settings,
    Eye,
    Download,
    Share2,
    Printer,
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    ZoomOut,
    Mail,
    Loader2,
    CheckCircle2
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function TestBuilderPage() {
    const { questions } = useQuestionStore()
    const { settings } = useTestStore()
    const [activeMode, setActiveMode] = useState<'config' | 'preview'>('config')
    const [mounted, setMounted] = useState(false)
    const [preparing, setPreparing] = useState(false)
    const [prepared, setPrepared] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const handlePrepare = async () => {
        setPreparing(true)
        try {
            const res = await fetch('/api/exams', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    testName: settings.testName,
                    schoolName: settings.schoolName,
                    teacherName: settings.teacherName,
                    questions: questions,
                    settings: settings
                })
            })
            if (res.ok) {
                setPrepared(true)
                setTimeout(() => setPrepared(false), 3000)
                // In a real app, generate PDF here
            }
        } catch (err) {
            console.error(err)
        } finally {
            setPreparing(false)
        }
    }

    if (!mounted) return null

    return (
        <div className="min-h-screen bg-slate-50/50">
            <div className="container mx-auto p-4 md:p-6 space-y-6 animate-in fade-in duration-700">
                <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/30">
                            <FileText className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">{settings.testName || 'Adsız Sınav'}</h1>
                            <p className="text-sm text-muted-foreground">{questions.length} Soru • {settings.schoolName}</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 border bg-white rounded-lg hover:bg-muted transition-all font-medium">
                            <Share2 className="w-4 h-4" /> Paylaş
                        </button>
                        <div className="w-px h-8 bg-border mx-1 hidden md:block"></div>
                        <button
                            onClick={handlePrepare}
                            disabled={preparing || questions.length === 0}
                            className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:scale-105 active:scale-95 shadow-lg shadow-primary/20 transition-all font-bold disabled:opacity-50 min-w-[180px] justify-center"
                        >
                            {preparing ? <Loader2 className="w-4 h-4 animate-spin" /> : prepared ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                            {prepared ? 'Sınav Kaydedildi' : 'Hazırla ve İndir'}
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Sidebar / Config */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="flex bg-white p-1.5 rounded-2xl border shadow-sm">
                            <button
                                onClick={() => setActiveMode('config')}
                                className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all", activeMode === 'config' ? "bg-slate-100 text-primary font-bold shadow-sm" : "text-muted-foreground hover:text-foreground")}
                            >
                                <Settings className="w-4 h-4" /> Ayarlar
                            </button>
                            <button
                                onClick={() => setActiveMode('preview')}
                                className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all", activeMode === 'preview' ? "bg-slate-100 text-primary font-bold shadow-sm" : "text-muted-foreground hover:text-foreground")}
                            >
                                <Eye className="w-4 h-4" /> Önizleme
                            </button>
                        </div>

                        <div className={cn("space-y-6", activeMode !== 'config' && "hidden lg:block")}>
                            <TestLayoutConfig />
                        </div>
                    </div>

                    {/* Main Preview Area */}
                    <div className="lg:col-span-8">
                        <div className="bg-white rounded-3xl border-2 shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col min-h-[85vh]">
                            {/* Toolset Bar */}
                            <div className="bg-slate-50 border-b px-6 py-3 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center bg-white border rounded-lg overflow-hidden shadow-sm">
                                        <button className="p-2 hover:bg-slate-50 border-r"><ZoomOut className="w-4 h-4" /></button>
                                        <span className="px-3 text-xs font-bold text-muted-foreground">75%</span>
                                        <button className="p-2 hover:bg-slate-50 border-l"><ZoomIn className="w-4 h-4" /></button>
                                    </div>
                                    <div className="hidden md:flex items-center gap-1">
                                        <button className="p-2 border rounded-lg bg-white shadow-sm hover:scale-110 duration-200"><Printer className="w-4 h-4" /></button>
                                        <button className="p-2 border rounded-lg bg-white shadow-sm hover:scale-110 duration-200"><Mail className="w-4 h-4" /></button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button className="p-2 hover:bg-slate-200 rounded-lg"><ChevronLeft className="w-5 h-5" /></button>
                                    <span className="text-sm font-bold">Sayfa 1 / 1</span>
                                    <button className="p-2 hover:bg-slate-200 rounded-lg"><ChevronRight className="w-5 h-5" /></button>
                                </div>
                            </div>

                            {/* A4 Content Preview Container */}
                            <div className="flex-1 overflow-auto bg-slate-200/30 p-4 md:p-8 flex justify-center custom-scrollbar">
                                <div className="w-full max-w-[800px] aspect-[1/1.414] bg-white shadow-2xl p-12 ring-1 ring-slate-900/5 flex flex-col relative scale-[1.0] origin-top transition-transform">
                                    {/* Draft Watermark */}
                                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03] rotate-[-45deg] select-none">
                                        <span className="text-9xl font-black">{settings.testName}</span>
                                    </div>

                                    {/* Header Section - FIXED ALIGNMENT */}
                                    <div className="text-center space-y-4 border-b-2 border-slate-900 pb-6 mb-8">
                                        <h1 className="text-xl font-bold uppercase tracking-tight">{settings.schoolName || 'KURUM ADI'}</h1>
                                        <div className="flex items-center justify-center gap-6 text-sm font-bold">
                                            <div className="flex-1 text-right">{settings.testName || 'SINAV ADI'}</div>
                                            <div className="w-px h-4 bg-slate-300"></div>
                                            <div className="flex-none">{settings.teacherName || 'ÖĞRETMEN'}</div>
                                            <div className="w-px h-4 bg-slate-300"></div>
                                            <div className="flex-1 text-left">
                                                {settings.className ? `${settings.className}. SINIF` : '... SINIF'}
                                                {settings.branchName ? ` / ${settings.branchName} ŞUBESİ` : ''}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Questions placeholder */}
                                    <div className={cn("grid gap-x-12", settings.columns === 1 ? "grid-cols-1" : "grid-cols-2")}>
                                        {questions.length > 0 ? (
                                            questions.map((q, i) => (
                                                <div key={q.id} style={{ marginBottom: `${settings.spacingMm}px` }} className="relative group">
                                                    <div className="flex gap-3">
                                                        <div className="font-bold shrink-0">{i + 1}.</div>
                                                        <div className="flex-1 space-y-4">
                                                            {q.imageUrl && <img src={q.imageUrl} className="max-h-[300px] w-auto mx-auto rounded border-2 border-transparent group-hover:border-primary/20 transition-all" />}
                                                            {q.content && <div className="text-sm leading-relaxed opacity-80">[Soru Metni]</div>}

                                                            {/* Fake Options for visuals */}
                                                            <div className="grid grid-cols-1 gap-1">
                                                                {['A', 'B', 'C', 'D', 'E'].map(o => (
                                                                    <div key={o} className="flex items-center gap-2 text-xs">
                                                                        <span className="w-4 h-4 border rounded-full flex items-center justify-center font-bold text-[8px]">{o})</span>
                                                                        <div className="h-0.5 bg-slate-100 rounded w-full"></div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="col-span-full h-96 flex flex-col items-center justify-center text-slate-400 gap-4 border-2 border-dashed rounded-3xl m-12">
                                                <FileText className="w-16 h-16 opacity-10" />
                                                <p className="font-medium italic">Havuzda hiç soru yok. Önce soru ekleyin.</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Optical Form Placeholder at bottom if enabled */}
                                    {settings.showOpticalForm && questions.length > 0 && (
                                        <div className="mt-auto pt-8 border-t-2 border-dashed border-slate-200">
                                            <div className="grid grid-cols-4 gap-4 text-[8px] font-bold">
                                                {[...Array(Math.min(4, Math.ceil(questions.length / 5)))].map((_, col) => (
                                                    <div key={col} className="space-y-1">
                                                        {[...Array(5)].map((_, row) => {
                                                            const qNum = col * 5 + row + 1;
                                                            if (qNum > questions.length) return null;
                                                            return (
                                                                <div key={row} className="flex items-center gap-1">
                                                                    <span className="w-2">{qNum}.</span>
                                                                    {[...Array(settings.opticalOptions)].map((_, i) => (
                                                                        <div key={i} className="w-3 h-3 border border-slate-900 rounded-full"></div>
                                                                    ))}
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                ))}
                                            </div>
                                            <p className="text-[6px] text-center mt-4 text-slate-400 uppercase tracking-widest font-black">Cevap Kağıdı Bölümü</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
