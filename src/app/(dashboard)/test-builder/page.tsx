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
import { PDFExportService } from '@/lib/pdf-export'

export default function TestBuilderPage() {
    const { questions } = useQuestionStore()
    const { settings } = useTestStore()
    const [activeMode, setActiveMode] = useState<'config' | 'preview'>('config')
    const [mounted, setMounted] = useState(false)
    const [preparing, setPreparing] = useState(false)
    const [prepared, setPrepared] = useState(false)
    const [scale, setScale] = useState(0.75)
    const [currentPage, setCurrentPage] = useState(1)
    const previewRef = React.useRef<HTMLDivElement | null>(null)
    const questionsPerPage = (settings as any).questionsPerPage || 20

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
                        <button title="Paylaş" aria-label="Paylaş" className="flex items-center gap-2 px-4 py-2 border bg-white rounded-lg hover:bg-muted transition-all font-medium">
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
                                            <button title="Zoom azalt" aria-label="Zoom azalt" onClick={() => setScale((s) => Math.max(0.25, +(s - 0.1).toFixed(2)))} className="p-2 hover:bg-slate-50 border-r"><ZoomOut className="w-4 h-4" /></button>
                                            <span className="px-3 text-xs font-bold text-muted-foreground">{Math.round(scale * 100)}%</span>
                                            <button title="Zoom artır" aria-label="Zoom artır" onClick={() => setScale((s) => Math.min(2, +(s + 0.1).toFixed(2)))} className="p-2 hover:bg-slate-50 border-l"><ZoomIn className="w-4 h-4" /></button>
                                        </div>
                                    <div className="hidden md:flex items-center gap-1">
                                        <button title="Yazdır" aria-label="Yazdır" onClick={async () => {
                                            // print the preview area
                                            if (!previewRef.current) return
                                            const html = previewRef.current.innerHTML
                                            const w = window.open('', '_blank', 'toolbar=0,location=0,menubar=0')
                                            if (w) {
                                                w.document.write('<html><head><title>' + (settings.testName || 'Sınav') + '</title>')
                                                w.document.write('<style>body{margin:0;padding:20px;font-family:Inter, Arial, sans-serif;} .page{box-shadow:none;}</style>')
                                                w.document.write('</head><body>')
                                                w.document.write(html)
                                                w.document.write('</body></html>')
                                                w.document.close()
                                                w.focus()
                                                setTimeout(() => w.print(), 300)
                                            }
                                        }} className="p-2 border rounded-lg bg-white shadow-sm hover:scale-110 duration-200"><Printer className="w-4 h-4" /></button>
                                        <button title="PDF indir" aria-label="PDF indir" onClick={async () => {
                                            try {
                                                await PDFExportService.generateExam(questions, settings)
                                            } catch (e) {
                                                console.error('PDF export failed', e)
                                                alert('PDF oluşturulamadı')
                                            }
                                        }} className="p-2 border rounded-lg bg-white shadow-sm hover:scale-110 duration-200"><Download className="w-4 h-4" /></button>
                                        <button title="Excel indir" aria-label="Excel indir" onClick={() => {
                                            try {
                                                // simple CSV export compatible with Excel
                                                const headers = ['Soru No', 'Soru Metni', 'A', 'B', 'C', 'D', 'E']
                                                const rows = questions.map((q, i) => [i+1, q.content ? (typeof q.content === 'string' ? q.content : JSON.stringify(q.content)) : '', '','','','',''])
                                                const csv = [headers, ...rows].map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
                                                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                                                const url = URL.createObjectURL(blob)
                                                const a = document.createElement('a')
                                                a.href = url
                                                a.download = `${settings.testName || 'sınav'}.csv`
                                                document.body.appendChild(a)
                                                a.click()
                                                a.remove()
                                                URL.revokeObjectURL(url)
                                            } catch (e) {
                                                console.error('Excel export failed', e)
                                                alert('Excel/CSV oluşturulamadı')
                                            }
                                        }} className="p-2 border rounded-lg bg-white shadow-sm hover:scale-110 duration-200"><FileText className="w-4 h-4" /></button>
                                        <button title="E-posta ile gönder" aria-label="E-posta ile gönder" onClick={() => {
                                            // mailto fallback
                                            const subject = encodeURIComponent(settings.testName || 'Sınav')
                                            const body = encodeURIComponent(`Sınav hazır: ${settings.testName}\nOkul: ${settings.schoolName}`)
                                            window.location.href = `mailto:?subject=${subject}&body=${body}`
                                        }} className="p-2 border rounded-lg bg-white shadow-sm hover:scale-110 duration-200"><Mail className="w-4 h-4" /></button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button title="Önceki sayfa" aria-label="Önceki sayfa" className="p-2 hover:bg-slate-200 rounded-lg"><ChevronLeft className="w-5 h-5" /></button>
                                    <span className="text-sm font-bold">Sayfa 1 / 1</span>
                                    <button title="Sonraki sayfa" aria-label="Sonraki sayfa" className="p-2 hover:bg-slate-200 rounded-lg"><ChevronRight className="w-5 h-5" /></button>
                                </div>
                            </div>

                            {/* A4 Content Preview Container */}
                            <div className="flex-1 overflow-auto bg-slate-200/30 p-4 md:p-8 flex justify-center custom-scrollbar">
                                        {(() => {
                                            const renderByType = () => {
                                        const commonHeader = (
                                            <div>
                                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03] rotate-[-45deg] select-none">
                                                    <span className="text-9xl font-black">{settings.testName}</span>
                                                </div>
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
                                            </div>
                                        )

                                        if (settings.testType === 'Tarama Testi') {
                                            // Large optical-only page
                                            return (
                                                <div className="w-full h-full flex flex-col items-center justify-center">
                                                    <div className="relative w-[85%] h-[85%] bg-white border shadow-inner">
                                                        {/* corner marks */}
                                                        <div className="absolute -top-4 -left-4 w-6 h-6 bg-black" />
                                                        <div className="absolute -top-4 -right-4 w-6 h-6 bg-black" />
                                                        <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-black" />
                                                        <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-black" />
                                                        <div className="p-6">
                                                            <div className="text-sm font-bold mb-4">Optik Form - {settings.opticalOptions} seçenek</div>
                                                                                    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${settings.opticalFormConfig?.questionsPerRow || 5}, minmax(0, 1fr))` }}>
                                                                                        {(() => {
                                                                                            const total = questions.length || 30
                                                                                            const cols = settings.opticalFormConfig?.questionsPerRow || 5
                                                                                            const rows = Math.ceil(total / cols)
                                                                                            const items: number[] = []
                                                                                            for (let c = 0; c < cols; c++) {
                                                                                                for (let r = 0; r < rows; r++) {
                                                                                                    const qNum = c * rows + r + 1
                                                                                                    if (qNum > total) continue
                                                                                                    items.push(qNum)
                                                                                                }
                                                                                            }
                                                                                            return items.map((num) => (
                                                                                                <div key={num} className="flex items-center gap-2 text-xs">
                                                                                                    <div className="w-4 text-right">{num}.</div>
                                                                                                    <div className="flex gap-1">
                                                                                                        {Array.from({ length: settings.opticalOptions }).map((_, o) => <div key={o} className="w-4 h-4 border rounded-full" />)}
                                                                                                    </div>
                                                                                                </div>
                                                                                            ))
                                                                                        })()}
                                                                                    </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        }

                                        if (settings.testType === 'Yaprak Test') {
                                            // Single column questions, small optical form on right
                                            return (
                                                <div className="flex gap-6">
                                                    <div className="flex-1">
                                                        {commonHeader}
                                                        <div className="space-y-4">
                                                            {questions.slice((currentPage-1)*questionsPerPage, currentPage*questionsPerPage).map((q, i) => (
                                                                <div key={q.id || i} className="flex gap-3">
                                                                    <div className="font-bold shrink-0">{i + 1}.</div>
                                                                    <div className="flex-1">
                                                                        <div className="text-sm">[Soru Metni]</div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="w-44">
                                                        <div className="p-2 border rounded">Optik Form</div>
                                                    </div>
                                                </div>
                                            )
                                        }

                                        if (settings.testType === 'Yazılı Yoklama') {
                                            // No optical form, larger spacing
                                            return (
                                                <div>
                                                    {commonHeader}
                                                    <div className="space-y-8">
                                                        {questions.slice((currentPage-1)*questionsPerPage, currentPage*questionsPerPage).map((q, i) => (
                                                            <div key={q.id || i} className="text-lg py-6 border-b">{(currentPage-1)*questionsPerPage + i + 1}. {q.content ? '[Soru Metni]' : 'Soru içeriği'}</div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )
                                        }

                                        // Default: Deneme Sınavı (two-column, optical at bottom optionally)
                                        return (
                                            <div className="flex flex-col h-full">
                                                {commonHeader}
                                                <div style={{ display: 'grid', gridTemplateColumns: settings.columns === 1 ? '1fr' : '1fr 1fr', columnGap: '3rem' }}>
                                                    {questions.length > 0 ? (
                                                        questions.slice((currentPage-1)*questionsPerPage, currentPage*questionsPerPage).map((q, i) => (
                                                            <div key={q.id || i} className={`relative group`} style={{ marginBottom: `${settings.spacingMm || 10}mm` }}>
                                                                <div className="flex gap-3">
                                                                    <div className="font-bold shrink-0">{(currentPage-1)*questionsPerPage + i + 1}.</div>
                                                                    <div className="flex-1 space-y-4">
                                                                        {q.imageUrl && <img src={q.imageUrl} alt={`Soru görseli ${(currentPage-1)*questionsPerPage + i + 1}`} className="max-h-[300px] w-auto mx-auto rounded border-2 border-transparent group-hover:border-primary/20 transition-all" />}
                                                                        {q.content && <div className="text-sm leading-relaxed opacity-80">[Soru Metni]</div>}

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

                                                {settings.showOpticalForm && questions.length > 0 && (
                                                    <div className="mt-auto pt-8 border-t-2 border-dashed border-slate-200">
                                                        <div className="grid gap-4 text-[8px] font-bold" style={{ gridTemplateColumns: `repeat(${Math.min(4, settings.opticalFormConfig?.questionsPerRow || 5)}, minmax(0,1fr))` }}>
                                                            {(() => {
                                                                const total = questions.length
                                                                const cols = Math.min(4, settings.opticalFormConfig?.questionsPerRow || 5)
                                                                const rows = Math.ceil(total / cols)
                                                                const colsArr = Array.from({ length: cols })
                                                                return colsArr.map((_, col) => (
                                                                    <div key={col} className="space-y-1">
                                                                        {Array.from({ length: rows }).map((__, row) => {
                                                                            const qNum = col * rows + row + 1
                                                                            if (qNum > total) return null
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
                                                                ))
                                                            })()}
                                                        </div>
                                                        <p className="text-[6px] text-center mt-4 text-slate-400 uppercase tracking-widest font-black">Cevap Kağıdı Bölümü</p>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    }
                                    // Use inline styles for padding (mm) and scale to avoid Tailwind runtime issues
                                    const paddingMm = settings.marginMm || 20
                                    const style: React.CSSProperties = {
                                        padding: `${paddingMm}mm`,
                                        transform: `scale(${scale})`,
                                        transformOrigin: 'top left'
                                    }

                                    return (
                                        <div ref={previewRef} style={style} className={`w-full max-w-[800px] aspect-[1/1.414] bg-white shadow-2xl ring-1 ring-slate-900/5 flex flex-col relative transition-transform origin-top-left`}>
                                            {renderByType()}
                                        </div>
                                    )
                                })()}
                            </div>
                        </div>
                    </div>
                </div>
                {/* Pagination / Share controls for mobile */}
                <div className="container mx-auto p-4 md:p-6 hidden lg:flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button title="Önceki sayfa" aria-label="Önceki sayfa" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="p-2 hover:bg-slate-200 rounded-lg"><ChevronLeft className="w-5 h-5" /></button>
                        <span className="text-sm font-bold">Sayfa {currentPage} / {Math.max(1, Math.ceil(questions.length / questionsPerPage))}</span>
                        <button title="Sonraki sayfa" aria-label="Sonraki sayfa" onClick={() => setCurrentPage(p => Math.min(Math.max(1, Math.ceil(questions.length / questionsPerPage)), p + 1))} className="p-2 hover:bg-slate-200 rounded-lg"><ChevronRight className="w-5 h-5" /></button>
                    </div>
                    <div className="flex items-center gap-2">
                        <button title="Paylaş" aria-label="Paylaş" onClick={async () => {
                            const shareData = { title: settings.testName || 'Sınav', text: settings.testName || '', url: window.location.href }
                            try {
                                if ((navigator as any).share) {
                                    await (navigator as any).share(shareData)
                                } else {
                                    await navigator.clipboard.writeText(window.location.href)
                                    alert('Bağlantı panoya kopyalandı')
                                }
                            } catch (err) {
                                console.error(err)
                                try { await navigator.clipboard.writeText(window.location.href); alert('Bağlantı panoya kopyalandı') } catch { /* ignore */ }
                            }
                        }} className="flex items-center gap-2 px-4 py-2 border bg-white rounded-lg hover:bg-muted transition-all font-medium">
                            <Share2 className="w-4 h-4" /> Paylaş
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
