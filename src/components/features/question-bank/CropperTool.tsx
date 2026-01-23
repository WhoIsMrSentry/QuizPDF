'use client'

import React, { useEffect, useRef, useState } from 'react'
import * as fabric from 'fabric'
import { Scissors, Square, MousePointer2, Trash2, Check, ChevronLeft, ChevronRight, Upload } from 'lucide-react'
import { useQuestionStore } from '@/hooks/use-question-store'
import { cn } from '@/lib/utils'

export function CropperTool() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const fabricCanvas = useRef<fabric.Canvas | null>(null)
    const [image, setImage] = useState<string | null>(null)
    const addQuestion = useQuestionStore((state) => state.addQuestion)
    const [isDrawing, setIsDrawing] = useState(true)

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
                correctAnswer: '', // Default empty answer for crops
                points: 1.0,
                layoutWidth: 'single',
            })

            canvas.remove(activeObject)
        }
    }

    return (
        <div className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsDrawing(false)}
                        className={cn("p-2.5 rounded-xl transition-all", !isDrawing ? "bg-indigo-600 shadow-lg shadow-indigo-100 text-white" : "text-slate-400 hover:bg-slate-50")}
                    >
                        <MousePointer2 className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => { setIsDrawing(true); addCropRect(); }}
                        className={cn("p-2.5 rounded-xl transition-all", isDrawing ? "bg-indigo-600 shadow-lg shadow-indigo-100 text-white" : "text-slate-400 hover:bg-slate-50")}
                    >
                        <Square className="w-5 h-5" />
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
                        className="p-2.5 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 transition-all"
                        title="Seçili Kutuyu Sil"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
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
                            <button onClick={() => { fabricCanvas.current?.clear(); setImage(null); }} className="p-2.5 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all">
                                <Trash2 className="w-5 h-5" />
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
        </div>
    )
}
