'use client'

import React, { useEffect, useRef, useState } from 'react'
import * as fabric from 'fabric'
import { Scissors, Square, MousePointer2, Trash2, Check, ChevronLeft, ChevronRight, Upload } from 'lucide-react'
import { QuestionEditor } from './QuestionEditor'
import { useQuestionStore } from '@/hooks/use-question-store'
import { cn } from '@/lib/utils'

export function CropperTool() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const fabricCanvas = useRef<fabric.Canvas | null>(null)
    const [image, setImage] = useState<string | null>(null)
    const addQuestion = useQuestionStore((state) => state.addQuestion)
    const [isDrawing, setIsDrawing] = useState(true)
    const [batchCrops, setBatchCrops] = useState<Array<any>>([])
    const [isBatchModalOpen, setIsBatchModalOpen] = useState(false)
    const [editingIndex, setEditingIndex] = useState<number | null>(null)
    const [editingItem, setEditingItem] = useState<any | null>(null)
    const [openEditorModal, setOpenEditorModal] = useState(false)
    const [editorPayloadIndex, setEditorPayloadIndex] = useState<number | null>(null)

    useEffect(() => {
        if (canvasRef.current && !fabricCanvas.current) {
            const canvas = new fabric.Canvas(canvasRef.current, {
                width: 800,
                height: 600,
                backgroundColor: '#f3f4f6',
            })
            fabricCanvas.current = canvas
        }
    }, [])

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = async (f) => {
                const data = f.target?.result as string
                setImage(data)

                const img = await fabric.FabricImage.fromURL(data)
                const canvas = fabricCanvas.current
                if (canvas && img) {
                    canvas.clear()
                    const scale = canvas.width! / img.width!
                    img.scale(scale)
                    canvas.add(img)
                    canvas.setActiveObject(img)
                    canvas.renderAll()
                }
            }
            reader.readAsDataURL(file)
        }
    }

    const addCropRect = () => {
        const canvas = fabricCanvas.current
        if (!canvas) return

        const rect = new fabric.Rect({
            left: 100,
            top: 100,
            fill: 'rgba(59, 130, 246, 0.2)',
            stroke: '#3b82f6',
            strokeWidth: 2,
            width: 200,
            height: 150,
            cornerColor: '#3b82f6',
            cornerSize: 10,
            transparentCorners: false,
        })
        canvas.add(rect)
        canvas.setActiveObject(rect)
    }

    const getRectObjects = () => {
        const canvas = fabricCanvas.current
        if (!canvas) return []
        return canvas.getObjects().filter(o => o instanceof fabric.Rect) as fabric.Rect[]
    }

    const focusRectAt = (index: number) => {
        const rects = getRectObjects()
        const r = rects[index]
        if (!r || !fabricCanvas.current) return
        fabricCanvas.current.setActiveObject(r)
        fabricCanvas.current.renderAll()
    }

    const rotateSelectedRect = (deg = 90) => {
        const canvas = fabricCanvas.current
        const active = canvas?.getActiveObject() as fabric.Rect | null
        if (!active) return
        active.rotate(((active.angle || 0) + deg) % 360)
        canvas?.renderAll()
    }

    const flipSelectedRect = (axis: 'x' | 'y') => {
        const canvas = fabricCanvas.current
        const active = canvas?.getActiveObject() as fabric.Rect | null
        if (!active) return
        if (axis === 'x') active.set('flipX', !active.flipX)
        else active.set('flipY', !active.flipY)
        canvas?.renderAll()
    }

    const nudgeSelectedRect = (dx = 0, dy = 0) => {
        const canvas = fabricCanvas.current
        const active = canvas?.getActiveObject() as fabric.Rect | null
        if (!active) return
        active.set('left', (active.left || 0) + dx)
        active.set('top', (active.top || 0) + dy)
        canvas?.renderAll()
    }

    const downloadDataUrl = (filename: string, dataUrl: string) => {
        const a = document.createElement('a')
        a.href = dataUrl
        a.download = filename
        document.body.appendChild(a)
        a.click()
        a.remove()
    }

    const exportSelectedRect = () => {
        const canvas = fabricCanvas.current
        const active = canvas?.getActiveObject() as fabric.Rect | null
        if (!canvas || !active) return
        const data = canvas.toDataURL({
            left: active.left,
            top: active.top,
            width: active.width! * active.scaleX!,
            height: active.height! * active.scaleY!,
            format: 'png',
            multiplier: 1
        } as any)
        downloadDataUrl(`crop_${Date.now()}.png`, data)
    }

    const captureCrop = () => {
        const canvas = fabricCanvas.current
        const activeObject = canvas?.getActiveObject()

        if (canvas && activeObject && activeObject instanceof fabric.Rect) {
            const croppedDataUrl = canvas.toDataURL({
                left: activeObject.left,
                top: activeObject.top,
                width: activeObject.width! * activeObject.scaleX!,
                height: activeObject.height! * activeObject.scaleY!,
                format: 'png',
                multiplier: 1
            })

            addQuestion({
                imageUrl: croppedDataUrl,
                correctAnswer: '',
                points: 1.0,
                layoutWidth: 'single',
            })

            canvas.remove(activeObject)
        }
    }

    const captureAllCrops = () => {
        const canvas = fabricCanvas.current
        if (!canvas) return
        const rects = canvas.getObjects().filter(o => o instanceof fabric.Rect) as fabric.Rect[]
        // sort top->left
        rects.sort((a,b) => (a.top || 0) - (b.top || 0) || (a.left || 0) - (b.left || 0))
        const captures: any[] = []
        for (const r of rects) {
            const cropped = canvas.toDataURL({
                left: r.left,
                top: r.top,
                width: r.width! * r.scaleX!,
                height: r.height! * r.scaleY!,
                format: 'png',
                multiplier: 1
            })
            // estimate difficulty by crop area ratio
            const imgW = canvas.width || 1
            const imgH = canvas.height || 1
            const area = (r.width! * r.scaleX!) * (r.height! * r.scaleY!)
            const areaRatio = area / (imgW * imgH)
            let difficulty = 'easy'
            if (areaRatio > 0.08) difficulty = 'hard'
            else if (areaRatio > 0.04) difficulty = 'medium'

            captures.push({ imageUrl: cropped, correctAnswer: '', points: 1.0, layoutWidth: 'single', estimatedDifficulty: difficulty, tags: [`difficulty:${difficulty}`] })
        }
        // open modal for review
        setBatchCrops(captures)
        setIsBatchModalOpen(true)
    }

    const removeBatchItem = (index: number) => {
        setBatchCrops((prev) => prev.filter((_, i) => i !== index))
    }

    const updateBatchItem = (index: number, updates: Partial<any>) => {
        setBatchCrops((prev) => prev.map((it, i) => i === index ? { ...it, ...updates } : it))
    }

    const addAllBatch = async () => {
        for (const item of batchCrops) {
            await addQuestion(item)
        }
        setBatchCrops([])
        setIsBatchModalOpen(false)
        // remove rects from canvas
        const canvas = fabricCanvas.current
        if (canvas) {
            const rects = canvas.getObjects().filter(o => o instanceof fabric.Rect) as fabric.Rect[]
            rects.forEach(r => canvas.remove(r))
        }
    }

    const openEditItem = (index: number) => {
        setEditingIndex(index)
        setEditingItem({ ...batchCrops[index] })
    }

    const saveEditItem = (index: number) => {
        if (editingItem == null) return
        setBatchCrops(prev => prev.map((it, i) => i === index ? editingItem : it))
        setEditingIndex(null)
        setEditingItem(null)
    }

    const closeEdit = () => { setEditingIndex(null); setEditingItem(null) }

    const openInEditor = (index: number) => {
        setEditorPayloadIndex(index)
        setOpenEditorModal(true)
    }

    const onEditorSave = (payload: any) => {
        if (editorPayloadIndex == null) return
        updateBatchItem(editorPayloadIndex, payload)
        setOpenEditorModal(false)
        setEditorPayloadIndex(null)
    }

    return (
        <div className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsDrawing(false)}
                        aria-label="İmleç modu"
                        title="İmleç modu"
                        className={cn("p-2.5 rounded-xl transition-all", !isDrawing ? "bg-indigo-600 shadow-lg shadow-indigo-100 text-white" : "text-slate-400 hover:bg-slate-50")}
                    >
                        <MousePointer2 className="w-5 h-5" aria-hidden />
                    </button>
                    <button
                        onClick={() => { setIsDrawing(true); addCropRect(); }}
                        aria-label="Yeni kırpma kutusu ekle"
                        title="Yeni kırpma kutusu ekle"
                        className={cn("p-2.5 rounded-xl transition-all", isDrawing ? "bg-indigo-600 shadow-lg shadow-indigo-100 text-white" : "text-slate-400 hover:bg-slate-50")}
                    >
                        <Square className="w-5 h-5" aria-hidden />
                    </button>
                    <div className="w-px h-6 bg-slate-200 mx-1" />
                    <button
                        onClick={() => {
                            const canvas = fabricCanvas.current;
                            const active = canvas?.getActiveObject();
                            if (active) {
                                canvas?.remove(active);
                                canvas?.renderAll();
                            }
                        }}
                        aria-label="Seçili kutuyu sil"
                        title="Seçili kutuyu sil"
                        className="p-2.5 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 transition-all"
                    >
                        <Trash2 className="w-5 h-5" aria-hidden />
                    </button>
                    <button onClick={() => rotateSelectedRect(-90)} aria-label="Seçili döndür (sol)" title="Seçili döndür (sol)" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">
                        <ChevronLeft className="w-5 h-5" aria-hidden />
                    </button>
                    <button onClick={() => rotateSelectedRect(90)} aria-label="Seçili döndür (sağ)" title="Seçili döndür (sağ)" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">
                        <ChevronRight className="w-5 h-5" aria-hidden />
                    </button>
                    <button onClick={() => flipSelectedRect('x')} aria-label="Yatay flip" title="Yatay flip" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">
                        <MousePointer2 className="w-5 h-5" aria-hidden />
                    </button>
                    <button onClick={() => flipSelectedRect('y')} aria-label="Dikey flip" title="Dikey flip" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">
                        <Square className="w-5 h-5" aria-hidden />
                    </button>
                    <button onClick={() => nudgeSelectedRect(-5,0)} aria-label="Nudge sol" title="Nudge sol" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">◀</button>
                    <button onClick={() => nudgeSelectedRect(5,0)} aria-label="Nudge sağ" title="Nudge sağ" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">▶</button>
                    <button onClick={() => nudgeSelectedRect(0,-5)} aria-label="Nudge yukarı" title="Nudge yukarı" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">▲</button>
                    <button onClick={() => nudgeSelectedRect(0,5)} aria-label="Nudge aşağı" title="Nudge aşağı" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">▼</button>
                    <button onClick={exportSelectedRect} aria-label="Seçili kırpımı indir" title="Seçili kırpımı indir" className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-50">⤓</button>
                </div>

                <div className="flex items-center gap-2">
                    {!image ? (
                        <label className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl cursor-pointer hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-indigo-100 font-bold text-sm">
                            <Upload className="w-4 h-4" />
                            <span>Dosya Yükle</span>
                            <input type="file" className="hidden" onChange={onFileChange} accept="image/*,application/pdf" />
                        </label>
                    ) : (
                        <>
                            <button onClick={captureCrop} className="flex items-center gap-2 bg-green-500 text-white px-6 py-2.5 rounded-xl hover:bg-green-600 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-green-100 font-bold text-sm">
                                <Check className="w-4 h-4" />
                                <span>Kırp ve Ekle</span>
                            </button>
                            <button onClick={captureAllCrops} className="flex items-center gap-2 bg-amber-500 text-white px-6 py-2.5 rounded-xl hover:bg-amber-600 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-amber-100 font-bold text-sm">
                                <ChevronRight className="w-4 h-4" />
                                <span>Toplu Önizle</span>
                            </button>
                            <button onClick={() => { fabricCanvas.current?.clear(); setImage(null); }} aria-label="Tümünü temizle" title="Tümünü temizle" className="p-2.5 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all">
                                <Trash2 className="w-5 h-5" aria-hidden />
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="flex-1 bg-muted rounded-xl border-2 border-dashed overflow-hidden flex items-center justify-center relative min-h-[500px]">
                {!image && (
                    <div className="text-center space-y-2">
                        <Scissors className="w-12 h-12 mx-auto opacity-20" />
                        <p className="text-muted-foreground">PDF veya Görsel yükleyerek başlayın</p>
                    </div>
                )}
                <canvas ref={canvasRef} />
            </div>

            <div className="mt-2">
                <h4 className="font-bold mb-2">Mevcut Kırpma Kutuları</h4>
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {getRectObjects().map((r, idx) => (
                        <button key={idx} onClick={() => focusRectAt(idx)} className="px-3 py-2 rounded border text-sm">#{idx+1}</button>
                    ))}
                </div>
            </div>

            {isBatchModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-start justify-center p-6 z-50">
                    <div className="bg-white rounded-2xl w-full max-w-4xl p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-black text-lg">Toplu Kırpım Önizlemesi</h3>
                            <div className="flex gap-2">
                                <button onClick={() => setIsBatchModalOpen(false)} className="px-4 py-2 rounded-xl border">Kapat</button>
                                <button onClick={() => {
                                    // download all previews
                                    batchCrops.forEach((c, i) => downloadDataUrl(`crop_${i+1}.png`, c.imageUrl))
                                }} className="px-4 py-2 rounded-xl border">Tümünü İndir</button>
                                <button onClick={addAllBatch} className="px-4 py-2 rounded-xl bg-indigo-600 text-white">Tümünü Ekle</button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {batchCrops.map((c, idx) => (
                                <div key={idx} className="border rounded-xl p-3">
                                    <img src={c.imageUrl} alt={`Crop preview ${idx+1}`} className="w-full h-40 object-contain bg-slate-50 rounded" />
                                    <div className="mt-2 flex items-center gap-2">
                                        <label className="text-xs font-black">Cevap</label>
                                        <select aria-label={`Cevap ${idx+1}`} value={c.correctAnswer} onChange={(e) => updateBatchItem(idx, { correctAnswer: e.target.value })} className="ml-2 p-2 rounded">
                                            {['', 'A','B','C','D','E'].map(o => <option key={o} value={o}>{o || '-'}</option>)}
                                        </select>
                                        <label className="text-xs font-black ml-4">Puan</label>
                                        <input aria-label={`Puan ${idx+1}`} type="number" value={c.points} onChange={(e) => updateBatchItem(idx, { points: Number(e.target.value) })} className="w-20 p-2 rounded ml-2" />
                                    </div>
                                    <div className="mt-3 flex justify-between">
                                        <div className="flex gap-2">
                                            <button onClick={() => removeBatchItem(idx)} className="px-3 py-2 rounded-xl border text-sm">Kaldır</button>
                                            <button onClick={() => openEditItem(idx)} className="px-3 py-2 rounded-xl border text-sm">Düzenle</button>
                                            <button onClick={() => openInEditor(idx)} className="px-3 py-2 rounded-xl border text-sm">Editor'da Aç</button>
                                        </div>
                                        <div>
                                            <button onClick={() => { addQuestion(c); removeBatchItem(idx) }} className="px-3 py-2 rounded-xl bg-green-500 text-white text-sm">Ekle</button>
                                            <button onClick={() => downloadDataUrl(`crop_${idx+1}.png`, c.imageUrl)} className="ml-2 px-3 py-2 rounded-xl border text-sm">İndir</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                )}

                {editingItem && (
                    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                        <div className="bg-white rounded-2xl p-6 w-full max-w-2xl">
                            <h4 className="font-bold mb-4">Kırpımı Düzenle</h4>
                            <div className="flex gap-4">
                                <div className="w-1/3">
                                    <img src={editingItem.imageUrl} alt="Editing crop preview" className="w-full h-48 object-contain bg-slate-50 rounded" />
                                </div>
                                <div className="flex-1 space-y-3">
                                    <div>
                                        <label className="text-sm font-black">Cevap</label>
                                        <select aria-label="Düzenlenen cevap" value={editingItem.correctAnswer} onChange={(e) => setEditingItem({ ...editingItem, correctAnswer: e.target.value })} className="ml-2 p-2 rounded">
                                            {['', 'A','B','C','D','E'].map(o => <option key={o} value={o}>{o || '-'}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-black">Puan</label>
                                        <input aria-label="Düzenlenen puan" type="number" value={editingItem.points} onChange={(e) => setEditingItem({ ...editingItem, points: Number(e.target.value) })} className="ml-2 p-2 rounded w-28" />
                                    </div>
                                    <div>
                                        <label className="text-sm font-black">Etiketler (virgülle ayır)</label>
                                        <input aria-label="Etiketler" title="Etiketler (virgülle ayır)" placeholder="ör: geometry, easy" type="text" value={(editingItem.tags || []).join(',')} onChange={(e) => setEditingItem({ ...editingItem, tags: e.target.value.split(',').map((s:string)=>s.trim()).filter(Boolean) })} className="w-full p-2 rounded" />
                                    </div>
                                    <div className="flex justify-end gap-2 pt-2">
                                        <button onClick={closeEdit} className="px-4 py-2 rounded-xl border">İptal</button>
                                        <button onClick={() => saveEditItem(editingIndex ?? 0)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white">Kaydet</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {openEditorModal && editorPayloadIndex != null && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-2xl w-full max-w-3xl p-6">
                            <h3 className="font-black mb-4">Editor'da Düzenle</h3>
                            <div>
                                {/* lazy load QuestionEditor to avoid circular imports at top-level */}
                                <React.Suspense fallback={<div>Yükleniyor...</div>}>
                                    <QuestionEditor initialContent={undefined} initialImageUrl={batchCrops[editorPayloadIndex].imageUrl} initialCorrectAnswer={batchCrops[editorPayloadIndex].correctAnswer} onSave={onEditorSave} />
                                </React.Suspense>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <button onClick={() => setOpenEditorModal(false)} className="px-4 py-2 rounded-xl border">Kapat</button>
                            </div>
                        </div>
                    </div>
                )}
        </div>
    )
}

