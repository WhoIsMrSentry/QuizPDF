'use client'

import React, { useRef, useState } from 'react'
import { useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import Webcam from 'react-webcam'
import { processOmrFromDataUrl } from '@/lib/omr/browser'
import { getStudentByQr } from '@/lib/supabase'
import { Card } from '@/components/ui/card'
import { Camera, Scan, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function OcrReaderPage() {
    const webcamRef = useRef<Webcam>(null)
    const [scanning, setScanning] = useState(false)
    const [lastResult, setLastResult] = useState<any>(null)
    const [live, setLive] = useState(false)
    const [overlay, setOverlay] = useState<any[]>([])
    const detectorRef = useRef<number | null>(null)
    const [lastCaptureImage, setLastCaptureImage] = useState<string | null>(null)

    const [settings, setSettings] = useState(() => ({
        questionsPerRow: 5,
        bubbleFillThreshold: 0.25,
        minBubbleArea: 40,
        gridOrder: 'row-major',
        adaptiveBlockSize: 11,
        adaptiveC: 2
    }))
    const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null)

    useEffect(() => {
        try {
            const raw = localStorage.getItem('omrSettings')
            if (raw) {
                const parsed = JSON.parse(raw)
                setSettings(s => ({...s, ...(parsed||{})}))
            }
        } catch (e) {
            // ignore
        }
    }, [])

    // hide advanced OMR settings from students
    const { user, fetchUser } = useAuth()
    useEffect(() => {
        fetchUser()
    }, [fetchUser])

    const saveSettings = () => {
        try {
            localStorage.setItem('omrSettings', JSON.stringify(settings))
            setSettingsSavedMsg('Ayarlar kaydedildi')
            setTimeout(() => setSettingsSavedMsg(null), 2000)
        } catch (e) {
            alert('Ayar kaydetme başarısız')
        }
    }

    function computeQuestionResults(warpedInfo: any, thresholdOverride?: number) {
        const threshold = typeof thresholdOverride === 'number' ? thresholdOverride : (settings?.bubbleFillThreshold ?? 0.25)
        if (!warpedInfo || !warpedInfo.mapping) return null
        const mapping = warpedInfo.mapping as any[]
        const byQ = new Map<number, any[]>()
        mapping.forEach((m:any, idx:number) => {
            const q = Number(m.question || idx+1)
            const arr = byQ.get(q) || []
            arr.push(m)
            byQ.set(q, arr)
        })

        const results: any[] = []
        let answered = 0
        for (const [q, arr] of byQ.entries()) {
            const items = (arr as any[]).slice()
            items.sort((a:any,b:any)=> (a.colIndex ?? 0) - (b.colIndex ?? 0))
            let max = -1, selIndex = -1, ambiguous = false
            items.forEach((it:any, i:number)=>{
                const fr = (it.bubble && (it.bubble.fillRatio ?? it.bubble.fill_ratio)) ?? 0
                if (fr > max) { max = fr; selIndex = i; ambiguous = false }
                else if (Math.abs(fr - max) < 0.05) ambiguous = true
            })
            const selected = max >= threshold ? selIndex : null
            if (selected !== null) answered++
            const label = selected !== null ? ("ABCDE")[selected] ?? String(selected+1) : null
            results.push({ question: q, options: items.length, selectedIndex: selected, selectedLabel: label, fillRatio: max, ambiguous })
        }
        const total = results.length
        const score = total ? Math.round((answered / total) * 100) : null
        return { perQuestion: results.sort((a:any,b:any)=>a.question-b.question), answered, total, score, errorRate: score != null ? Math.max(0,100-score) : null }
    }

    const capture = async () => {
        const img = webcamRef.current?.getScreenshot()
        if (!img) return
        setLastCaptureImage(img)
        setScanning(true)
        try {
            // try client-side OMR first
            const result = await processOmrFromDataUrl(img, { questionsPerRow: settings.questionsPerRow, bubbleFillThreshold: settings.bubbleFillThreshold, minBubbleArea: settings.minBubbleArea, gridOrder: settings.gridOrder as 'row-major' | 'column-major', adaptiveBlockSize: settings.adaptiveBlockSize, adaptiveC: settings.adaptiveC })
            // compute a simple score: average fillRatio of detected bubbles (if any)
            let score = null
            let errorRate = null
            if (result.warpedInfo && result.warpedInfo.bubbles && result.warpedInfo.bubbles.length) {
                const fills = result.warpedInfo.bubbles.map((b:any) => b.fillRatio || 0)
                const avg = fills.reduce((a:number,b:number)=>a+b,0)/fills.length
                score = Math.round((avg || 0) * 100)
                errorRate = Math.max(0, 100 - score)
            }
            const mappingRes = computeQuestionResults(result.warpedInfo, settings.bubbleFillThreshold)
            const finalScore = mappingRes?.score ?? score
            setLastResult({ student: null, score: finalScore, errorRate: mappingRes?.errorRate ?? errorRate, raw: result, questions: mappingRes?.perQuestion ?? null })
            // if QR detected in result, try to resolve to a student record via Supabase
            if (result.warpedInfo?.decodedQr) {
                const qr = String(result.warpedInfo.decodedQr)
                    try {
                        const student = await getStudentByQr(qr)
                        if (student) setLastResult((prev: any) => ({...prev, student: student.name || student.email || student.id, studentObj: student}))
                        else setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                    } catch (err) {
                        setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                    }
            }
        } catch (e) {
            // fallback: call server process endpoint
            try {
                const resp = await fetch('/api/omr/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: img }) })
                const json = await resp.json()
                const r = json.result || json
                let score = null
                let errorRate = null
                if (r.warpedInfo && r.warpedInfo.bubbles) {
                    const fills = r.warpedInfo.bubbles.map((b:any) => b.fillRatio || 0)
                    const avg = fills.reduce((a:number,b:number)=>a+b,0)/Math.max(1,fills.length)
                    score = Math.round((avg || 0) * 100)
                    errorRate = Math.max(0, 100 - score)
                }
                const mappingRes2 = computeQuestionResults(r.warpedInfo, settings.bubbleFillThreshold)
                const finalScore2 = mappingRes2?.score ?? score
                setLastResult({ student: null, score: finalScore2, errorRate: mappingRes2?.errorRate ?? errorRate, raw: r, questions: mappingRes2?.perQuestion ?? null })
                    if (r.warpedInfo?.decodedQr) {
                        const qr = String(r.warpedInfo.decodedQr)
                        try {
                            const student = await getStudentByQr(qr)
                            if (student) setLastResult((prev: any) => ({...prev, student: student.name || student.email || student.id, studentObj: student}))
                            else setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                        } catch (err) {
                            setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                        }
                    }
            } catch (err) {
                setLastResult({ error: String(err) })
            }
        } finally {
            setScanning(false)
        }
    }

    const saveAndNext = async () => {
        if (!lastResult) return alert('Önce bir okuma yapın')
        try {
            const payload: any = {
                answers: { omr: lastResult.raw ?? null, perQuestion: lastResult.questions ?? null },
                score: lastResult.score ?? null
            }

            // prefer student id if available
            if (lastResult.studentObj && lastResult.studentObj.id) payload.studentId = lastResult.studentObj.id
            else if (lastResult.student) payload.studentName = lastResult.student

            // examId could be selected from UI later; leaving null for now
            const resp = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
            const data = await resp.json()
            if (data?.error) throw new Error(data.error)
            // if API returned submission id, attach it to lastResult.raw
            if (data?.id) setLastResult((prev:any)=> ({...prev, raw: {...(prev.raw||{}), submissionId: data.id}}))
            alert('Kaydedildi')
            // clear last result for next capture
            setLastResult(null)
        } catch (err:any) {
            alert('Kayıt başarısız: ' + (err?.message || String(err)))
        }
    }

    const reprocess = async () => {
        if (!lastCaptureImage) return alert('Önce bir fotoğraf çekin')
        setScanning(true)
        try {
            const result = await processOmrFromDataUrl(lastCaptureImage, { questionsPerRow: settings.questionsPerRow, bubbleFillThreshold: settings.bubbleFillThreshold, minBubbleArea: settings.minBubbleArea, gridOrder: settings.gridOrder as 'row-major' | 'column-major', adaptiveBlockSize: settings.adaptiveBlockSize, adaptiveC: settings.adaptiveC })
            const mappingRes = computeQuestionResults(result.warpedInfo, settings.bubbleFillThreshold)
            const finalScore = mappingRes?.score ?? null
            setLastResult({ student: null, score: finalScore, errorRate: mappingRes?.errorRate ?? null, raw: result, questions: mappingRes?.perQuestion ?? null })
            if (result.warpedInfo?.decodedQr) {
                const qr = String(result.warpedInfo.decodedQr)
                try {
                    const student = await getStudentByQr(qr)
                    if (student) setLastResult((prev: any) => ({...prev, student: student.name || student.email || student.id, studentObj: student}))
                    else setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                } catch (err) {
                    setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                }
            }
        } catch (e:any) {
            alert('Yeniden işleme başarısız: ' + (e?.message || String(e)))
        } finally { setScanning(false) }
    }

    useEffect(() => {
        // live detection loop
        if (live) {
            detectorRef.current = window.setInterval(async () => {
                try {
                    const img = webcamRef.current?.getScreenshot()
                    if (!img) return
                    const res = await processOmrFromDataUrl(img, { questionsPerRow: settings.questionsPerRow, bubbleFillThreshold: settings.bubbleFillThreshold, minBubbleArea: settings.minBubbleArea, gridOrder: settings.gridOrder as 'row-major' | 'column-major', adaptiveBlockSize: settings.adaptiveBlockSize, adaptiveC: settings.adaptiveC })
                    if (res?.warpedInfo?.bubbles && res.width && res.height) {
                        const video = (webcamRef.current as any)?.video as HTMLVideoElement | undefined
                        const vw = video?.clientWidth || 640
                        const vh = video?.clientHeight || 480
                        const scaleX = vw / (res.width || 1)
                        const scaleY = vh / (res.height || 1)
                        const shapes = res.warpedInfo.bubbles.map((b:any)=>({
                            left: (b.x - b.w/2) * scaleX,
                            top: (b.y - b.h/2) * scaleY,
                            width: b.w * scaleX,
                            height: b.h * scaleY,
                            filled: b.filled,
                        }))
                        setOverlay(shapes)
                        if (res.warpedInfo.decodedQr) {
                            const qr = String(res.warpedInfo.decodedQr)
                                try {
                                    const student = await getStudentByQr(qr)
                                    if (student) setLastResult((prev: any) => ({...prev, student: student.name || student.email || student.id, studentObj: student}))
                                    else setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                                } catch (err) {
                                    setLastResult((prev: any) => ({...prev, student: qr, studentObj: null}))
                                }
                        }
                    }
                } catch (e) {
                    // ignore
                }
            }, 1200)
        } else {
            if (detectorRef.current) { clearInterval(detectorRef.current); detectorRef.current = null }
            setOverlay([])
        }
        return () => { if (detectorRef.current) { clearInterval(detectorRef.current); detectorRef.current = null } }
    }, [live])

    return (
        <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-500">
            <header>
                <h1 className="text-3xl font-bold tracking-tight">Optik Okuyucu</h1>
                <p className="text-muted-foreground">Kameranızı optik forma hizalayarak sonuçları anlık okuyun.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Camera Viewport */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <Card className="aspect-[4/3] bg-black rounded-3xl overflow-hidden relative border-4 border-slate-900 shadow-2xl">
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            className="w-full h-full object-cover opacity-80"
                        />

                        {/* Live overlay: draw detected bubbles over video */}
                        <div className="absolute inset-0 pointer-events-none">
                            {overlay.map((s, idx) => {
                                    const left = Math.round(s.left || 0)
                                    const top = Math.round(s.top || 0)
                                    const w = Math.max(1, Math.round(s.width || 1))
                                    const h = Math.max(1, Math.round(s.height || 1))
                                    const classes = `${s.filled ? 'border-2 border-teal-400 shadow-[0_0_12px_rgba(6,182,212,0.25)]' : 'border border-dashed border-white/60'} absolute rounded-lg left-[${left}px] top-[${top}px] w-[${w}px] h-[${h}px]`
                                    return <div key={idx} className={classes} aria-hidden />
                                })}
                        </div>

                        {/* Calibration Overlay */}
                        <div className="absolute inset-0 pointer-events-none p-12 flex flex-col justify-between">
                            <div className="flex justify-between">
                                <div className="w-12 h-12 border-t-8 border-l-8 border-primary rounded-tl-xl"></div>
                                <div className="w-12 h-12 border-t-8 border-r-8 border-primary rounded-tr-xl"></div>
                            </div>

                            <div className="self-center">
                                <div className="w-64 h-80 border-2 border-dashed border-white/30 rounded-3xl flex items-center justify-center">
                                    <div className={cn(
                                        "animate-pulse flex flex-col items-center gap-2",
                                        scanning ? "text-primary" : "text-white/40"
                                    )}>
                                        <Scan className="w-12 h-12" />
                                        <span className="text-xs font-bold uppercase tracking-widest">Hizala</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between">
                                <div className="w-12 h-12 border-b-8 border-l-8 border-primary rounded-bl-xl"></div>
                                <div className="w-12 h-12 border-b-8 border-r-8 border-primary rounded-br-xl"></div>
                            </div>
                        </div>

                        {/* Scanning Animation */}
                        {scanning && (
                            <div className="absolute inset-0 bg-primary/10 overflow-hidden">
                                <div className="w-full h-1 bg-primary absolute top-0 animate-[scan_2s_infinite]"></div>
                            </div>
                        )}
                    </Card>

                    <div className="flex justify-center">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={capture}
                                disabled={scanning}
                                aria-label="Fotoğraf çek"
                                title="Fotoğraf çek"
                                className="bg-primary text-white p-6 rounded-full shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all group"
                            >
                                <Camera className="w-8 h-8" />
                            </button>
                            <button
                                onClick={() => setLive(v => !v)}
                                className={cn("px-4 py-3 rounded-lg font-bold border", live ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700')}
                            >
                                {live ? 'Canlı Taramayı Durdur' : 'Canlı Tara'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Results / History */}
                <div className="lg:col-span-4 space-y-6">
                    {user && user.role !== 'STUDENT' ? (
                        <Card className="p-4">
                        <h3 className="font-bold mb-2">OMR Ayarları</h3>
                        <div className="space-y-2">
                            <div className="flex items-start gap-2">
                                <label htmlFor="questionsPerRowInput" className="text-sm w-40">Sütun başına soru</label>
                                <div className="flex-1">
                                    <input id="questionsPerRowInput" title="Sütun başına soru" placeholder="5" type="number" value={settings.questionsPerRow} onChange={(e)=>setSettings(s=>({...s,questionsPerRow: Number(e.target.value)}))} className="w-full border p-2 rounded" />
                                    <p className="text-xs text-slate-500 mt-1">Optik formda bir satırda kaç soru olduğunu belirtir. Genelde 3–7 arası kullanılır.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <label htmlFor="bubbleFillThresholdInput" className="text-sm w-40">Doluluk eşiği (0-1)</label>
                                <div className="flex-1">
                                    <input id="bubbleFillThresholdInput" title="Doluluk eşiği" placeholder="0.25" type="number" step="0.01" min="0" max="1" value={settings.bubbleFillThreshold} onChange={(e)=>setSettings(s=>({...s,bubbleFillThreshold: Number(e.target.value)}))} className="w-full border p-2 rounded" />
                                    <p className="text-xs text-slate-500 mt-1">Balonun doluluğuna göre seçilmiş sayılır. Daha düşük değerler hassasiyeti artırır fakat yanlış pozitifleri yükseltebilir.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <label htmlFor="minBubbleAreaInput" className="text-sm w-40">Min baloncuk alanı (px)</label>
                                <div className="flex-1">
                                    <input id="minBubbleAreaInput" title="Minimum baloncuk alanı" placeholder="40" type="number" value={settings.minBubbleArea} onChange={(e)=>setSettings(s=>({...s,minBubbleArea: Number(e.target.value)}))} className="w-full border p-2 rounded" />
                                    <p className="text-xs text-slate-500 mt-1">Algılanan küçük lekeleri eleyerek gerçek balonları hedefler. Kamera çözünürlüğüne göre ayarlayın.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <label className="text-sm w-40">Grid Order</label>
                                <div className="flex-1">
                                    <select value={settings.gridOrder} onChange={(e)=>setSettings(s=>({...s,gridOrder: e.target.value}))} className="w-full border p-2 rounded" title="Grid order">
                                        <option value="row-major">Row-major (satır öncelikli)</option>
                                        <option value="column-major">Column-major (sütun öncelikli)</option>
                                    </select>
                                    <p className="text-xs text-slate-500 mt-1">Optik formdaki balonların sıra düzenini belirtir. Formunuz soldan sağa satır-satır mı yoksa sütun-sütun mu numaralandırılmış kontrol edin.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <label className="text-sm w-40">Adaptive block size</label>
                                <div className="flex-1">
                                    <input type="number" id="adaptiveBlockSize" value={settings.adaptiveBlockSize} onChange={(e)=>setSettings(s=>({...s,adaptiveBlockSize: Number(e.target.value)}))} className="w-full border p-2 rounded" title="Adaptive block size for thresholding" />
                                    <p className="text-xs text-slate-500 mt-1">Görüntü eşiklemesinde kullanılan yerel pencere boyutu. Tek sayılar tercih edilir (ör. 11, 15).</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <label className="text-sm w-40">Adaptive C</label>
                                <div className="flex-1">
                                    <input type="number" id="adaptiveC" step="0.1" value={settings.adaptiveC} onChange={(e)=>setSettings(s=>({...s,adaptiveC: Number(e.target.value)}))} className="w-full border p-2 rounded" title="Adaptive C parameter for thresholding" />
                                    <p className="text-xs text-slate-500 mt-1">Eşikleme sırasında yerel ortalamadan çıkarılacak sabit. Pozlama/kontrast sorunlarını dengelemek için kullanılır.</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={saveSettings} disabled={scanning} className={`px-3 py-2 rounded ${scanning ? 'bg-slate-300 text-slate-600' : 'bg-indigo-600 text-white'}`}>Kaydet</button>
                                <button onClick={reprocess} disabled={scanning || !lastCaptureImage} className={`px-3 py-2 rounded border ${scanning || !lastCaptureImage ? 'opacity-60 cursor-not-allowed' : ''}`}>Yeniden İşle</button>
                                {settingsSavedMsg ? <div className="text-sm text-green-600 ml-2">{settingsSavedMsg}</div> : null}
                            </div>
                        </div>
                        </Card>
                    ) : null}
                    <Card className="p-6 border-none shadow-xl ring-1 ring-slate-100 bg-white">
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <Scan className="w-5 h-5 text-primary" /> Son Okunan Sonuç
                        </h3>

                        {lastResult ? (
                            <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                                {lastResult.error ? (
                                    <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                                        <p className="text-sm text-red-600 font-semibold">Hata: {String(lastResult.error)}</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-4 bg-green-50 p-4 rounded-2xl border border-green-100">
                                            <div className="bg-green-500 text-white p-2 rounded-xl">
                                                <CheckCircle2 className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-green-700/50 uppercase">Son Okuma</p>
                                                <p className="font-bold text-green-700">{lastResult.student ?? 'Tanımlanamadı'}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 border rounded-2xl">
                                                <p className="text-xs font-bold text-muted-foreground uppercase">Net Puan</p>
                                                <p className="text-2xl font-black">{lastResult.score ?? '-'}%</p>
                                            </div>
                                            <div className="p-4 border rounded-2xl">
                                                <p className="text-xs font-bold text-muted-foreground uppercase">Hata Payı</p>
                                                <p className="text-2xl font-black text-blue-600">{lastResult.errorRate != null ? `${lastResult.errorRate}%` : '-'}</p>
                                            </div>
                                        </div>
                                        <div className="pt-2">
                                                {lastResult.raw?.warpedInfo?.preview ? (
                                                    <div className="mb-2">
                                                        <p className="text-xs font-medium mb-1">Warp Önizlemesi</p>
                                                        <img src={lastResult.raw.warpedInfo.preview} alt="warp preview" className="w-full rounded-lg border" />
                                                    </div>
                                                ) : null}
                                                <pre className="text-xs bg-slate-50 p-2 rounded max-h-40 overflow-auto">{JSON.stringify(lastResult.raw ?? {}, null, 2)}</pre>

                                                {lastResult.questions ? (
                                                    <div className="mt-3">
                                                        <p className="text-xs font-medium mb-2">Soru Bazlı Sonuç</p>
                                                        <div className="grid grid-cols-8 gap-2 max-h-40 overflow-auto">
                                                            {lastResult.questions.map((q:any) => (
                                                                <div key={q.question} aria-label={`Soru ${q.question}`} title={`Soru ${q.question}`} className={cn("p-2 rounded-md text-center text-xs font-bold", q.selectedLabel ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-500')}>
                                                                    <div className="text-[10px]">#{q.question}</div>
                                                                    <div className="text-sm">{q.selectedLabel ?? '-'}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : null}
                                        </div>
                                                    <button onClick={saveAndNext} className="w-full py-3 bg-slate-900 text-white rounded-xl font-black shadow-lg">KAYDET VE SIRADAKİ</button>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed flex flex-col items-center gap-2 text-muted-foreground">
                                <AlertCircle className="w-8 h-8 opacity-20" />
                                <p className="text-sm font-medium">Bekleniyor...</p>
                            </div>
                        )}
                    </Card>

                    <Card className="p-6 border-none shadow-xl ring-1 ring-slate-100">
                        <h3 className="font-bold border-b pb-4 mb-4">Okuma Geçmişi</h3>
                        <div className="text-sm text-slate-500">Henüz kayıtlı okuma geçmişi yok.</div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
