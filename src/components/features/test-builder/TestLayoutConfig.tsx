'use client'

import React from 'react'
import { useTestStore } from '@/hooks/use-test-store'
import { Card } from '@/components/ui/card'
import {
    Type,
    Layout,
    GripHorizontal,
    CheckSquare
} from 'lucide-react'
import { cn } from '@/lib/utils'

export function TestLayoutConfig() {
    const { settings, updateSettings } = useTestStore()

    return (
        <div className="space-y-6">
            <Card className="p-6 space-y-4">
                <h3 className="font-black text-xl flex items-center gap-3 text-slate-900 uppercase tracking-tight">
                    <Type className="w-6 h-6 text-indigo-600" /> Sınav Kimliği
                </h3>

                <div className="space-y-4">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Sınav Türü</label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {['Deneme Sınavı', 'Yaprak Test', 'Yazılı Yoklama', 'Tarama Testi'].map(type => (
                            <button
                                key={type}
                                onClick={() => {
                                    // Apply sensible defaults per test type
                                    if (type === 'Tarama Testi') {
                                        updateSettings({ testType: type, showOpticalForm: true, opticalOptions: 4, columns: 1, opticalFormConfig: { ...settings.opticalFormConfig, questionsPerRow: 5 } })
                                    } else if (type === 'Yaprak Test') {
                                        updateSettings({ testType: type, showOpticalForm: true, opticalOptions: 5, columns: 1, opticalFormConfig: { ...settings.opticalFormConfig, questionsPerRow: 4 } })
                                    } else if (type === 'Yazılı Yoklama') {
                                        updateSettings({ testType: type, showOpticalForm: false, columns: 1 })
                                    } else {
                                        // Deneme Sınavı
                                        updateSettings({ testType: type, showOpticalForm: false, columns: 2 })
                                    }
                                }}
                                className={cn(
                                    "px-4 py-3 rounded-2xl text-sm font-black transition-all border-2",
                                    settings.testType === type
                                        ? "bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100 scale-105"
                                        : "bg-white border-slate-100 text-slate-500 hover:border-indigo-200 hover:text-indigo-600"
                                )}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase">Sınav Adı</label>
                        <input
                            aria-label="Sınav adı"
                            value={settings.testName}
                            onChange={(e) => updateSettings({ testName: e.target.value })}
                            className="w-full bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase">Okul Adı</label>
                        <input
                            aria-label="Okul adı"
                            value={settings.schoolName}
                            onChange={(e) => updateSettings({ schoolName: e.target.value })}
                            className="w-full bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase">Hoca Adı</label>
                        <input
                            aria-label="Öğretmen adı"
                            value={settings.teacherName}
                            onChange={(e) => updateSettings({ teacherName: e.target.value })}
                            className="w-full bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase">Sınıf / Şube</label>
                        <div className="flex gap-2">
                            <select
                                aria-label="Sınıf seç"
                                value={settings.className}
                                onChange={(e) => updateSettings({ className: e.target.value })}
                                className="flex-1 bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none appearance-none cursor-pointer"
                            >
                                <option value="">Sınıf</option>
                                {['5', '6', '7', '8', '9', '10', '11', '12', 'Mezun'].map(g => (
                                    <option key={g} value={g}>{g}. Sınıf</option>
                                ))}
                            </select>
                            <select
                                aria-label="Şube seç"
                                value={settings.branchName}
                                onChange={(e) => updateSettings({ branchName: e.target.value })}
                                className="w-20 bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none appearance-none cursor-pointer"
                            >
                                <option value="">Şube</option>
                                {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(b => (
                                    <option key={b} value={b}>{b}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </Card>

            <Card className="p-6 space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Layout className="w-5 h-5 text-primary" /> Sayfa ve Dizgi Ayarları
                </h3>

                <div className="space-y-6">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <GripHorizontal className="w-4 h-4" /> Sorular Arası Boşluk
                            </label>
                            <span className="text-primary font-bold">{settings.spacingMm} mm</span>
                        </div>
                        <input
                            aria-label="Sorular arası boşluk"
                            type="range" min="0" max="100" step="5"
                            value={settings.spacingMm}
                            onChange={(e) => updateSettings({ spacingMm: parseInt(e.target.value) })}
                            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg bg-muted/10 gap-4 overflow-hidden">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-20 h-28 bg-white border rounded shadow-sm opacity-50 flex flex-col p-2 gap-2">
                                    <div className="h-2 w-full bg-muted rounded mb-1"></div>
                                    <div className="h-1 w-3/4 bg-muted rounded"></div>
                                    <div className="h-1 w-1/2 bg-muted rounded"></div>
                                </div>
                                <div className="text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded">Üst</div>
                            </div>

                            <div className="relative flex items-center justify-center" style={{ height: 72 }}>
                                <div className="w-[2px] bg-primary h-20" />
                                <div className="absolute bg-primary text-white text-[10px] px-3 py-1 rounded-full shadow-sm font-bold">{settings.spacingMm} mm</div>
                            </div>

                            <div className="flex flex-col items-center gap-2">
                                <div className="w-20 h-28 bg-white border rounded shadow-sm opacity-50 flex flex-col p-2 gap-2">
                                    <div className="h-2 w-full bg-muted rounded mb-1"></div>
                                    <div className="h-1 w-2/3 bg-muted rounded"></div>
                                    <div className="h-1 w-1/3 bg-muted rounded"></div>
                                </div>
                                <div className="text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded">Alt</div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Layout className="w-4 h-4" /> Sayfa Kenar Boşluğu
                            </label>
                            <span className="text-primary font-bold">{settings.marginMm} mm</span>
                        </div>
                        <input
                            aria-label="Sayfa kenar boşluğu"
                            type="range" min="5" max="50" step="1"
                            value={settings.marginMm}
                            onChange={(e) => updateSettings({ marginMm: parseInt(e.target.value) })}
                            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => updateSettings({ columns: 1 })}
                            className={cn("flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all", settings.columns === 1 ? "border-primary bg-primary/5" : "border-border hover:border-primary/20")}
                            aria-label="Tek sütun seç"
                        >
                            <div className="w-8 h-10 border-2 rounded"></div>
                            <span className="text-xs font-bold uppercase tracking-tight">Tek Sütun</span>
                        </button>
                        <button
                            onClick={() => updateSettings({ columns: 2 })}
                            className={cn("flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all", settings.columns === 2 ? "border-primary bg-primary/5" : "border-border hover:border-primary/20")}
                            aria-label="Çift sütun seç"
                        >
                            <div className="w-8 h-10 border-2 rounded flex gap-1 p-1">
                                <div className="flex-1 border mr-1"></div>
                                <div className="flex-1 border"></div>
                            </div>
                            <span className="text-xs font-bold uppercase tracking-tight">Çift Sütun</span>
                        </button>
                    </div>
                </div>
            </Card>

            <Card className="p-6 space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                    <CheckSquare className="w-5 h-5 text-primary" /> Ek Özellikler
                </h3>
                <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-muted/10 transition-colors cursor-pointer group">
                        <div className="flex flex-col">
                            <span className="text-sm font-bold">Optik Form Ekle</span>
                            <span className="text-xs text-muted-foreground">Testin sonuna cevap kağıdı ekler.</span>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.showOpticalForm}
                            onChange={(e) => updateSettings({ showOpticalForm: e.target.checked })}
                            className="w-6 h-6 accent-primary rounded-lg"
                        />
                    </label>
                    {settings.showOpticalForm && (
                        <div className="pl-6 space-y-3 border-l-4 border-primary/20 ml-3 animate-in fade-in slide-in-from-left-4 duration-500">
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Seçenek Yapısı</label>
                            <div className="flex gap-2">
                                {[4, 5].map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => updateSettings({ opticalOptions: opt })}
                                        className={cn("flex-1 py-2 rounded-xl border-2 font-bold text-sm transition-all", settings.opticalOptions === opt ? "bg-primary border-primary text-white shadow-lg" : "bg-white hover:border-primary/30")}
                                    >
                                        {opt} Seçenek
                                    </button>
                                ))}
                            </div>

                            <div className="pt-4">
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-bold">Öğrenci Bilgileri</label>
                                    <div className="flex gap-2">
                                        <label className="flex items-center gap-2 text-sm">
                                            <input type="checkbox" checked={settings.opticalFormConfig?.includeStudentName} onChange={(e) => updateSettings({ opticalFormConfig: { ...settings.opticalFormConfig, includeStudentName: e.target.checked } })} /> İsim
                                        </label>
                                        <label className="flex items-center gap-2 text-sm">
                                            <input type="checkbox" checked={settings.opticalFormConfig?.includeStudentNo} onChange={(e) => updateSettings({ opticalFormConfig: { ...settings.opticalFormConfig, includeStudentNo: e.target.checked } })} /> No
                                        </label>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold">Balon Boyutu (px)</label>
                                        <input aria-label="Balon boyutu" title="Balon boyutu (px)" type="range" min={8} max={24} value={settings.opticalFormConfig?.bubbleSize || 14} onChange={(e) => updateSettings({ opticalFormConfig: { ...settings.opticalFormConfig, bubbleSize: parseInt(e.target.value) } })} className="w-full" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold">Soru / Satır</label>
                                        <select aria-label="Soru başına seçenek" title="Soru / Satır" value={settings.opticalFormConfig?.questionsPerRow || 5} onChange={(e) => updateSettings({ opticalFormConfig: { ...settings.opticalFormConfig, questionsPerRow: parseInt(e.target.value) } })} className="w-full p-2 rounded border">
                                            {[3,4,5,6,7].map(n => <option key={n} value={n}>{n}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-4 p-4 border rounded bg-white">
                                    <div className="text-xs font-bold mb-2">Önizleme</div>
                                    <div className="flex gap-2 items-center">
                                        {settings.opticalFormConfig?.includeStudentName && <div className="text-sm">İsim: __________________</div>}
                                        {settings.opticalFormConfig?.includeStudentNo && <div className="text-sm">No: ______</div>}
                                    </div>
                                    <div className="mt-3 grid grid-cols-1 gap-2">
                                        {Array.from({ length: settings.opticalFormConfig?.questionsPerRow || 5 }).map((_, i) => {
                                            const size = settings.opticalFormConfig?.bubbleSize || 14
                                            return (
                                                <div key={i} className="flex items-center gap-2">
                                                    <div className={`rounded-full bg-slate-100 border w-[${size}px] h-[${size}px]`} aria-hidden />
                                                    <div className="text-sm">{i+1}</div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                    <div className="mt-3 text-xs text-slate-500">
                                        <strong>Not:</strong> <span className="font-medium">Balon Boyutu</span> kağıt üzerindeki tıklanabilir balonların piksel büyüklüğüdür. <span className="font-medium">Soru / Satır</span> ise optik formda bir satırda kaç soru yer alacağını belirler. Bu ayarlar, OMR tarama hassasiyetini etkileyebilir.
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    )
}
