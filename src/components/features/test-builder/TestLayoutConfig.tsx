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
                                onClick={() => updateSettings({ testType: type })}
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
                            value={settings.testName}
                            onChange={(e) => updateSettings({ testName: e.target.value })}
                            className="w-full bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase">Okul Adı</label>
                        <input
                            value={settings.schoolName}
                            onChange={(e) => updateSettings({ schoolName: e.target.value })}
                            className="w-full bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase">Hoca Adı</label>
                        <input
                            value={settings.teacherName}
                            onChange={(e) => updateSettings({ teacherName: e.target.value })}
                            className="w-full bg-muted/50 border-none rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase">Sınıf / Şube</label>
                        <div className="flex gap-2">
                            <select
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
                            type="range" min="0" max="100" step="5"
                            value={settings.spacingMm}
                            onChange={(e) => updateSettings({ spacingMm: parseInt(e.target.value) })}
                            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <div className="flex items-center justify-center p-4 border-2 border-dashed rounded-lg bg-muted/10 gap-2 overflow-hidden">
                            <div className="w-24 h-32 bg-white border rounded shadow-sm opacity-50 flex flex-col p-2 gap-1">
                                <div className="h-2 w-full bg-muted rounded mb-1"></div>
                                <div className="h-1 w-3/4 bg-muted rounded"></div>
                                <div className="h-1 w-1/2 bg-muted rounded"></div>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                                <div className="h-px bg-primary w-16 relative">
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full shadow-sm font-bold">{settings.spacingMm}mm</div>
                                </div>
                                <div className="w-px h-12 border-r-2 border-dashed border-primary/40"></div>
                                <div className="h-px bg-primary w-16"></div>
                            </div>
                            <div className="w-24 h-32 bg-white border rounded shadow-sm opacity-50 flex flex-col p-2 gap-1">
                                <div className="h-2 w-full bg-muted rounded mb-1"></div>
                                <div className="h-1 w-2/3 bg-muted rounded"></div>
                                <div className="h-1 w-1/3 bg-muted rounded"></div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => updateSettings({ columns: 1 })}
                            className={cn("flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all", settings.columns === 1 ? "border-primary bg-primary/5" : "border-border hover:border-primary/20")}
                        >
                            <div className="w-8 h-10 border-2 rounded"></div>
                            <span className="text-xs font-bold uppercase tracking-tight">Tek Sütun</span>
                        </button>
                        <button
                            onClick={() => updateSettings({ columns: 2 })}
                            className={cn("flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all", settings.columns === 2 ? "border-primary bg-primary/5" : "border-border hover:border-primary/20")}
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
                        </div>
                    )}
                </div>
            </Card>
        </div>
    )
}
