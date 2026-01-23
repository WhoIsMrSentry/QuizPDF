'use client'

import React, { useRef, useState } from 'react'
import Webcam from 'react-webcam'
import { Card } from '@/components/ui/card'
import { Camera, Scan, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function OcrReaderPage() {
    const webcamRef = useRef<Webcam>(null)
    const [scanning, setScanning] = useState(false)
    const [lastResult, setLastResult] = useState<any>(null)

    const capture = () => {
        setScanning(true)
        // Simulate OCR processing
        setTimeout(() => {
            setScanning(false)
            setLastResult({ student: 'Ahmet Yılmaz', score: 85, status: 'success' })
        }, 2000)
    }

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
                        <button
                            onClick={capture}
                            disabled={scanning}
                            className="bg-primary text-white p-8 rounded-full shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all group"
                        >
                            <Camera className="w-10 h-10" />
                        </button>
                    </div>
                </div>

                {/* Results / History */}
                <div className="lg:col-span-4 space-y-6">
                    <Card className="p-6 border-none shadow-xl ring-1 ring-slate-100 bg-white">
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <Scan className="w-5 h-5 text-primary" /> Son Okunan Sonuç
                        </h3>

                        {lastResult ? (
                            <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                                <div className="flex items-center gap-4 bg-green-50 p-4 rounded-2xl border border-green-100">
                                    <div className="bg-green-500 text-white p-2 rounded-xl">
                                        <CheckCircle2 className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-green-700/50 uppercase">Başarılı</p>
                                        <p className="font-bold text-green-700">{lastResult.student}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 border rounded-2xl">
                                        <p className="text-xs font-bold text-muted-foreground uppercase">Net Puan</p>
                                        <p className="text-2xl font-black">{lastResult.score}</p>
                                    </div>
                                    <div className="p-4 border rounded-2xl">
                                        <p className="text-xs font-bold text-muted-foreground uppercase">Hata Payı</p>
                                        <p className="text-2xl font-black text-blue-600">%0.2</p>
                                    </div>
                                </div>
                                <button className="w-full py-3 bg-slate-900 text-white rounded-xl font-black shadow-lg">KAYDET VE SIRADAKİ</button>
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
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-center justify-between text-sm p-2 hover:bg-slate-50 rounded-lg transition-colors">
                                    <span className="font-medium">Öğrenci #{100 + i}</span>
                                    <span className="font-black text-green-600">84.00</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
