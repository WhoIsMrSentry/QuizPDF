'use client'

import React, { useState } from 'react'
import { Card } from '@/components/ui/card'
import { User, Hash, Key, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function StudentLoginPage() {
    const [loading, setLoading] = useState(false)

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/blueprint.png')] opacity-10"></div>

            <Card className="w-full max-w-md overflow-hidden border-none shadow-2xl animate-in zoom-in-95 duration-500">
                <div className="bg-primary p-8 text-white text-center relative overflow-hidden">
                    <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="relative z-10 space-y-2">
                        <h1 className="text-3xl font-extrabold tracking-tight">Sınav Girişi</h1>
                        <p className="text-primary-foreground/80 font-medium">Lütfen bilgilerinizi eksiksiz giriniz.</p>
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">Öğrenci Adı Soyadı</label>
                            <div className="relative group">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <input
                                    placeholder="Örn: Ahmet Yılmaz"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-xl py-3 pl-11 pr-4 outline-none transition-all font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">Öğrenci Numarası</label>
                            <div className="relative group">
                                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <input
                                    placeholder="Örn: 1234"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-xl py-3 pl-11 pr-4 outline-none transition-all font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-1">Erişim Kodu</label>
                            <div className="relative group">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <input
                                    placeholder="Sınav Kodu"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-xl py-3 pl-11 pr-4 outline-none transition-all font-medium uppercase tracking-widest"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => setLoading(true)}
                        className="w-full bg-primary text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <Play className="w-6 h-6 fill-current" />
                                SINAVA BAŞLA
                            </>
                        )}
                    </button>

                    <p className="text-center text-xs text-muted-foreground font-medium italic">
                        Sınava başladığınızda süreniz otomatik olarak işlemeye başlayacaktır.
                    </p>
                </div>
            </Card>
        </div>
    )
}
