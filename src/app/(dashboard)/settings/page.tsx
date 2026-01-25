'use client'

import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import {
    User,
    Mail,
    School,
    Settings as SettingsIcon,
    Save,
    Shield,
    Bell,
    Loader2,
    CheckCircle2,
    X
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SettingsPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState(false)
    const [activeTab, setActiveTab] = useState('profile')
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        schoolName: 'Örnek Anadolu Lisesi'
    })

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch('/api/settings')
                const data = await res.json()
                setProfile(prev => ({ ...prev, ...data }))
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchSettings()
    }, [])

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const res = await fetch('/api/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profile)
            })
            if (res.ok) {
                setSuccess(true)
                setTimeout(() => setSuccess(false), 2000)
            }
        } catch (err) {
            console.error(err)
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="mt-4 text-slate-400 font-medium">Ayarlar yükleniyor...</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-500 max-w-4xl">
            <header className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight">Hesap Ayarları</h1>
                <p className="text-muted-foreground">Profil bilgilerinizi ve uygulama tercihlerini yönetin.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Sidebar Nav */}
                <div className="space-y-2">
                    {[
                        { id: 'profile', label: 'Profil', icon: User },
                        { id: 'notifications', label: 'Bildirimler', icon: Bell },
                        { id: 'security', label: 'Güvenlik', icon: Shield },
                        { id: 'general', label: 'Genel', icon: SettingsIcon },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "w-full flex items-center gap-4 px-6 py-4 rounded-[20px] font-black transition-all text-sm uppercase tracking-widest",
                                activeTab === tab.id
                                    ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100"
                                    : "text-slate-400 hover:bg-slate-50"
                            )}
                        >
                            <tab.icon className="w-5 h-5" /> {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="md:col-span-3 space-y-6">
                    {activeTab === 'profile' ? (
                        <div className="space-y-6">
                            <form onSubmit={handleSave} className="space-y-6">
                                <Card className="p-8 space-y-8 border-none shadow-xl ring-1 ring-slate-100">
                                    <div className="flex items-center gap-8">
                                        <div className="w-28 h-28 bg-indigo-50 rounded-[32px] flex items-center justify-center text-indigo-600 border-4 border-white shadow-2xl relative">
                                            <User className="w-12 h-12" />
                                            <button type="button" aria-label="Profil ayarları" title="Profil ayarları" className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-2.5 rounded-2xl shadow-xl hover:scale-110 transition-all border-4 border-white">
                                                <SettingsIcon className="w-5 h-5" aria-hidden />
                                            </button>
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{profile.name || 'Öğretmen'}</h3>
                                            <p className="text-sm text-muted-foreground">{profile.email}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Tam Ad Soyad</label>
                                            <div className="relative group">
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    required
                                                    aria-label="Tam ad soyad"
                                                    value={profile.name}
                                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 rounded-xl px-12 py-3 outline-none font-medium"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-slate-400">E-Posta Adresi</label>
                                            <div className="relative group">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    required
                                                    aria-label="E-posta adresi"
                                                    type="email"
                                                    value={profile.email}
                                                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 rounded-xl px-12 py-3 outline-none font-medium"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Okul / Kurum Adı</label>
                                            <div className="relative group">
                                                <School className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    aria-label="Okul adı"
                                                    value={profile.schoolName}
                                                    onChange={(e) => setProfile({ ...profile, schoolName: e.target.value })}
                                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 rounded-xl px-12 py-3 outline-none font-medium"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                                            <Shield className="w-4 h-4" />
                                            <span>Verileriniz güvenli sunucularımızda saklanır.</span>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="bg-primary text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 min-w-[160px] justify-center"
                                        >
                                            {saving ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : success ? (
                                                <CheckCircle2 className="w-5 h-5 animate-bounce" />
                                            ) : (
                                                <>
                                                    <Save className="w-5 h-5" />
                                                    Kaydet
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </Card>
                            </form>

                            <Card className="p-8 border-none shadow-xl ring-1 ring-slate-100 bg-red-50/50">
                                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                    <div>
                                        <h4 className="font-bold text-red-700">Tehlikeli Bölge</h4>
                                        <p className="text-sm text-red-600/70">Hesabınızı kalıcı olarak sildiğinizde tüm sınavlarınız ve öğrenci verileriniz kaybolur.</p>
                                    </div>
                                    <button className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-red-600/20 hover:bg-red-700 transition-all text-sm">
                                        Hesabı Sil
                                    </button>
                                </div>
                            </Card>
                        </div>
                    ) : (
                        <Card className="p-16 border-2 border-dashed flex flex-col items-center justify-center text-center gap-4 text-muted-foreground rounded-3xl bg-white shadow-sm">
                            <div className="bg-slate-50 p-6 rounded-full">
                                <SettingsIcon className="w-12 h-12 opacity-20" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Yakında Gelecek</h3>
                                <p className="max-w-xs mx-auto text-sm italic">Bu bölümdeki ayarlar şu an geliştirilme aşamasındadır.</p>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}
