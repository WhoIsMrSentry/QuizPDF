'use client'

import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import {
    Users,
    UserPlus,
    FileSpreadsheet,
    Plus,
    Key,
    GraduationCap,
    Loader2,
    X
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function ClassesPage() {
    const [classes, setClasses] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddModal, setShowAddModal] = useState(false)
    const [newClassName, setNewClassName] = useState('')
    const [newGrade, setNewGrade] = useState('')

    const fetchClasses = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/classes')
            const data = await res.json()
            setClasses(Array.isArray(data) ? data : [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchClasses()
    }, [])

    const handleAddClass = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const res = await fetch('/api/classes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newClassName, grade: newGrade })
            })
            if (res.ok) {
                setShowAddModal(false)
                setNewClassName('')
                setNewGrade('')
                fetchClasses()
            }
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Sınıf Yönetimi</h1>
                    <p className="text-muted-foreground">Öğrencilerinizi kaydedin ve erişim kodlarını yönetin.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl font-bold hover:scale-105 transition-all shadow-lg shadow-primary/20"
                >
                    <Plus className="w-5 h-5" /> Yeni Sınıf Oluştur
                </button>
            </header>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-4">
                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    <p className="font-medium text-slate-400">Sınıflar yükleniyor...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {classes.map((cls) => (
                        <Card key={cls.id} className="group overflow-hidden border-2 hover:border-primary/30 transition-all hover:shadow-xl hover:shadow-primary/5 bg-white">
                            <div className="p-6 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="bg-primary/10 text-primary p-3 rounded-2xl">
                                        <GraduationCap className="w-6 h-6" />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold">{cls.name} Sınıfı</h3>
                                    <p className="text-sm text-muted-foreground font-medium">{cls.grade}. Sınıf Düzeyi</p>
                                </div>

                                <div className="flex items-center gap-6 py-2">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Öğrenci</span>
                                        <span className="text-lg font-black">{cls._count?.students || 0}</span>
                                    </div>
                                    <div className="w-px h-8 bg-border"></div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Erişim Kodu</span>
                                        <div className="flex items-center gap-2">
                                            <Key className="w-3.5 h-3.5 text-primary" />
                                            <span className="text-sm font-black tracking-wider text-primary">{cls.accessCode}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-4 bg-muted/30 border-t flex items-center justify-between group-hover:bg-primary/5 transition-colors">
                                <button className="text-sm font-bold flex items-center gap-2 hover:text-primary transition-colors">
                                    <Users className="w-4 h-4" /> Detaylar
                                </button>
                            </div>
                        </Card>
                    ))}

                    <button
                        onClick={() => setShowAddModal(true)}
                        className="border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center gap-4 text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all group min-h-[250px]"
                    >
                        <div className="bg-muted group-hover:bg-primary/10 p-4 rounded-full transition-colors">
                            <Plus className="w-8 h-8" />
                        </div>
                        <span className="font-bold">Yeni Sınıf Ekle</span>
                    </button>
                </div>
            )}

            {/* Add Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <Card className="w-full max-w-md p-6 space-y-6 shadow-2xl relative">
                        <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-2 hover:bg-muted rounded-full">
                            <X className="w-5 h-5" />
                        </button>
                        <div>
                            <h2 className="text-2xl font-bold">Yeni Sınıf Oluştur</h2>
                            <p className="text-muted-foreground">Sınıf bilgilerini girerek öğrencilerinizi gruplayın.</p>
                        </div>
                        <form onSubmit={handleAddClass} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest">Sınıf Adı</label>
                                <input
                                    required
                                    value={newClassName}
                                    onChange={(e) => setNewClassName(e.target.value)}
                                    placeholder="Örn: 12-A"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 rounded-xl px-4 py-3 outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest">Sınıf Düzeyi</label>
                                <select
                                    required
                                    value={newGrade}
                                    onChange={(e) => setNewGrade(e.target.value)}
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-primary/20 rounded-xl px-4 py-3 outline-none"
                                >
                                    <option value="">Seçiniz</option>
                                    {['5', '6', '7', '8', '9', '10', '11', '12', 'Mezun'].map(g => (
                                        <option key={g} value={g}>{g}. Sınıf</option>
                                    ))}
                                </select>
                            </div>
                            <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
                                Kaydet ve Oluştur
                            </button>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    )
}
