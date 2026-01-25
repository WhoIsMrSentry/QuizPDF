'use client'

import React, { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import {
    Users,
    HardDrive,
    Building2,
    ShieldCheck,
    ArrowUpRight,
    TrendingUp,
    Search,
    Filter,
    MoreVertical,
    CheckCircle2,
    XCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import dynamic from 'next/dynamic'

const OmrQueue = dynamic(() => import('./omr/page').then(m => m.default), { ssr: false })

export default function AdminPage() {
    const [stats, setStats] = useState({
        totalInstitutions: 0,
        totalTeachers: 0,
        totalStudents: 0,
        activeExams: 0
    })
    const [users, setUsers] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            try {
                const [statsRes, usersRes] = await Promise.all([
                    fetch('/api/admin/stats').then(r => r.json()),
                    fetch('/api/admin/users').then(r => r.json())
                ])

                if (!statsRes || statsRes.error) {
                    console.error('stats error', statsRes)
                } else {
                    setStats(statsRes)
                }

                if (usersRes && !usersRes.error) setUsers(usersRes)
            } catch (e) {
                console.error('Failed to load admin data', e)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    return (
        <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">Kontrol Paneli</h1>
                    <p className="text-slate-500 font-medium">Sistem genelindeki tüm verileri ve kullanıcıları yönetin.</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-slate-100 rounded-2xl hover:bg-slate-50 font-black text-sm transition-all text-slate-600 uppercase tracking-widest">
                        Rapor Al
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 font-black text-sm transition-all shadow-xl shadow-indigo-100 uppercase tracking-widest">
                        Yeni Kurum Ekle
                    </button>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Toplam Kurum', value: stats.totalInstitutions, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Aktif Öğretmen', value: stats.totalTeachers, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Kayıtlı Öğrenci', value: stats.totalStudents, icon: HardDrive, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'Yapılan Sınav', value: stats.activeExams, icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-50' },
                ].map((stat, i) => (
                    <Card key={i} className="p-6 border-none shadow-xl ring-1 ring-slate-100 relative overflow-hidden group hover:ring-indigo-100 transition-all">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-12 -mt-12 transition-all group-hover:scale-110" />
                        <div className="flex items-center justify-between relative">
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
                                <p className="text-3xl font-black mt-2 text-slate-900">{stat.value}</p>
                                <div className="flex items-center gap-1 mt-2 text-green-600 font-black text-[10px] uppercase">
                                    <TrendingUp className="w-3 h-3" /> %12 Artış
                                </div>
                            </div>
                            <div className={cn("p-4 rounded-[20px] shadow-lg", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* User Management Table */}
                <Card className="lg:col-span-2 border-none shadow-2xl ring-1 ring-slate-100 overflow-hidden rounded-[32px]">
                    <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Kullanıcı Yönetimi</h3>
                            <p className="text-sm text-slate-500 font-medium">Sistemdeki son kullanıcı hareketleri</p>
                        </div>
                        <div className="flex gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    aria-label="Kullanıcı ara"
                                    placeholder="Kullanıcı ara..."
                                    className="pl-9 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-600/10 w-48 font-bold"
                                />
                            </div>
                            <button aria-label="Filtre" title="Filtre" className="p-2.5 bg-slate-50 rounded-xl text-slate-500 hover:bg-slate-100 transition-all">
                                <Filter className="w-5 h-5" aria-hidden />
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                <tr>
                                    <th className="px-8 py-5">Kullanıcı</th>
                                    <th className="px-8 py-5">Rol</th>
                                    <th className="px-8 py-5">Kurum</th>
                                    <th className="px-8 py-5">Durum</th>
                                    <th className="px-8 py-5 text-right">Eylem</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                    {loading ? (
                                        <tr><td className="px-8 py-5" colSpan={5}>Yükleniyor...</td></tr>
                                    ) : users.length === 0 ? (
                                        <tr><td className="px-8 py-5" colSpan={5}>Kayıtlı kullanıcı yok</td></tr>
                                    ) : (
                                        users.map((user: any, i: number) => (
                                            <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">
                                                            {user.name ? user.name[0] : user.email[0]}
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-black text-slate-900">{user.name || '—'}</span>
                                                            <span className="text-xs text-slate-400 font-medium">{user.email}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <span className={cn(
                                                        "text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg",
                                                        user.role === 'TEACHER' ? "bg-indigo-100 text-indigo-700" : "bg-purple-100 text-purple-700"
                                                    )}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <span className="text-sm font-bold text-slate-500">—</span>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                                                        <span className="text-sm font-black text-slate-700">Aktif</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <button aria-label="Kullanıcı işlemleri" title="Kullanıcı işlemleri" className="p-2 text-slate-300 hover:text-slate-600 transition-all">
                                                        <MoreVertical className="w-5 h-5" aria-hidden />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* System Health / Logs */}
                <div className="space-y-6">
                    <Card className="p-6 border-none shadow-xl ring-1 ring-slate-100 rounded-[32px]">
                        <h3 className="text-lg font-black mb-4">Optik Okuma Kuyruğu</h3>
                        <OmrQueue />
                    </Card>
                    <Card className="p-8 border-none shadow-xl ring-1 ring-slate-100 rounded-[32px] bg-slate-900 text-white">
                        <h3 className="text-lg font-black uppercase tracking-tight mb-6 flex items-center justify-between">
                            Sistem Durumu
                            <div className="flex gap-1">
                                <span className="w-1 h-1 bg-green-500 rounded-full animate-ping" />
                                <span className="w-1 h-3 bg-green-500 rounded-full" />
                            </div>
                        </h3>
                        <div className="space-y-6">
                            {[
                                { label: 'CPU Kullanımı', value: '%24', p: 24, c: 'bg-green-500' },
                                { label: 'RAM Kullanımı', value: '%48', p: 48, c: 'bg-indigo-500' },
                                { label: 'Disk Alanı', value: '%12', p: 12, c: 'bg-purple-500' },
                            ].map((item, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between text-xs font-black uppercase tracking-widest opacity-60">
                                        <span>{item.label}</span>
                                        <span>{item.value}</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                                        <div className={cn("h-full transition-all duration-1000", item.c, `w-[${item.p}%]`)} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-8 border-none shadow-xl ring-1 ring-slate-100 rounded-[32px] hover:ring-indigo-100 transition-all">
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Son Loglar</h4>
                        <div className="space-y-4">
                            {[
                                { t: '2 dk önce', m: 'Yeni kurum kaydı yapıldı: Marmara Üni.', c: 'bg-blue-100' },
                                { t: '15 dk önce', m: 'Sistem yedeği başarıyla alındı.', c: 'bg-green-100' },
                                { t: '45 dk önce', m: 'Kritik API limitine ulaşıldı.', c: 'bg-amber-100' },
                            ].map((log, i) => (
                                <div key={i} className="flex gap-3">
                                    <div className={cn("w-2 h-2 mt-1.5 rounded-full shrink-0", log.c)} />
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-slate-800">{log.m}</span>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase">{log.t}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-3 text-xs font-black text-indigo-600 uppercase tracking-widest hover:bg-slate-50 rounded-xl transition-all">
                            Tümünü Gör
                        </button>
                    </Card>
                </div>
            </div>
        </div>
    )
}
