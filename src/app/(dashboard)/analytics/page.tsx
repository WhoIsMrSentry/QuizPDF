"use client"

import React, { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts'
import {
    TrendingUp,
    Users,
    Award,
    Clock,
    FileSpreadsheet,
    Download,
    Search
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { jsPDF } from 'jspdf'

const COLORS = ['#22c55e', '#3b82f6', '#eab308', '#ef4444']

type ClassRow = any


export default function AnalyticsPage() {
    const [classes, setClasses] = useState<ClassRow[]>([])
    const [teacher, setTeacher] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const [questionData, setQuestionData] = useState<any[]>([])
    const [pieData, setPieData] = useState<any[]>([])

    useEffect(() => {
        async function load() {
            try {
                const [classesRes, settingsRes, analyticsRes] = await Promise.all([
                    fetch('/api/classes').then(r => r.json()),
                    fetch('/api/settings').then(r => r.json()),
                    fetch('/api/analytics/summary').then(r => r.json())
                ])

                if (!classesRes || classesRes.error) setClasses([])
                else setClasses(classesRes)

                if (settingsRes && !settingsRes.error) setTeacher(settingsRes)

                if (analyticsRes && !analyticsRes.error) {
                    if (analyticsRes.questionData && analyticsRes.questionData.length > 0) setQuestionData(analyticsRes.questionData)
                    if (analyticsRes.pieData && analyticsRes.pieData.length > 0) setPieData(analyticsRes.pieData)
                }
            } catch (e) {
                console.error('Failed to load analytics data', e)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const participantsCount = classes.reduce((sum, c: any) => sum + ((c._count && c._count.students) || 0), 0)
    return (
        <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900">Sınav Analizi</h1>
                    <p className="text-slate-500 font-medium">Matematik Deneme Sınavı - 8/A Sınıfı</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => {
                        try {
                            // Create CSV from classes/student summary
                            const headers = ['Sınıf', 'Öğrenci Sayısı']
                            const rows = classes.map(c => [c.name || '', ((c._count && c._count.students) || 0)])
                            const csv = [headers, ...rows].map(r => r.map(col => '"' + String(col).replace(/"/g, '""') + '"').join(',')).join('\n')
                            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                            const url = URL.createObjectURL(blob)
                            const a = document.createElement('a')
                            a.href = url
                            a.download = `analytics.csv`
                            document.body.appendChild(a)
                            a.click()
                            a.remove()
                            URL.revokeObjectURL(url)
                        } catch (e) {
                            console.error('CSV export failed', e)
                            alert('Excel/CSV raporu oluşturulamadı')
                        }
                    }} className="flex items-center gap-2 px-6 py-3 border-2 border-slate-100 rounded-2xl hover:bg-slate-50 font-black text-sm transition-all uppercase tracking-widest text-slate-600">
                        <FileSpreadsheet className="w-4 h-4 text-green-600" /> Excel
                    </button>
                    <button onClick={() => {
                        try {
                            const doc = new jsPDF({ unit: 'mm', format: 'a4' })
                            doc.setFontSize(16)
                            doc.text('Sınav Analizi Raporu', 105, 20, { align: 'center' })
                            doc.setFontSize(12)
                            let y = 30
                            doc.text(`Katılımcı sayısı: ${participantsCount}`, 20, y)
                            y += 8
                            doc.text(`Sınıflar:`, 20, y)
                            y += 8
                            classes.forEach((c, i) => {
                                doc.text(`${i+1}. ${c.name || '—'} — ${((c._count && c._count.students) || 0)} öğrenci`, 24, y)
                                y += 6
                                if (y > 270) { doc.addPage(); y = 20 }
                            })
                            doc.save('analytics-report.pdf')
                        } catch (e) {
                            console.error('PDF report failed', e)
                            alert('PDF raporu oluşturulamadı')
                        }
                    }} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 font-black text-sm transition-all shadow-xl shadow-indigo-100 uppercase tracking-widest">
                        <Download className="w-4 h-4" /> PDF Rapor
                    </button>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Sınıf Ortalaması', value: '-', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Katılımcı Sayısı', value: participantsCount.toString(), icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'En Yüksek Not', value: '-', icon: Award, color: 'text-green-600', bg: 'bg-green-50' },
                    { label: 'Ort. Bitirme Süresi', value: '-', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
                ].map((stat, i) => (
                    <Card key={i} className="p-6 border-none shadow-sm ring-1 ring-slate-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                                <p className="text-3xl font-black mt-1">{stat.value}</p>
                            </div>
                            <div className={cn("p-3 rounded-2xl", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bar Chart - Question Success */}
                <Card className="p-6 border-none shadow-xl ring-1 ring-slate-100">
                    <h3 className="text-lg font-bold mb-6">Soru Bazlı Başarı Oranı</h3>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={questionData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 500 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ fill: '#f8fafc' }}
                                />
                                <Bar dataKey="dogru" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={30} />
                                <Bar dataKey="yanlis" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Pie Chart - Score Distribution */}
                <Card className="p-6 border-none shadow-xl ring-1 ring-slate-100">
                    <h3 className="text-lg font-bold mb-6">Puan Dağılımı</h3>
                    <div className="h-[350px] flex items-center justify-center relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={120}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute flex flex-col items-center">
                            <span className="text-3xl font-black text-slate-800">{participantsCount}</span>
                            <span className="text-xs font-bold text-muted-foreground uppercase">Öğrenci</span>
                        </div>
                    </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                        {pieData.map((item, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${['bg-green-500','bg-blue-500','bg-amber-400','bg-red-500'][i % 4]}`} />
                                <span className="text-sm font-medium text-slate-600">{item.name}: </span>
                                <span className="text-sm font-black">{item.value} Kişi</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Student List Table */}
            <Card className="border-none shadow-xl ring-1 ring-slate-100 overflow-hidden">
                <div className="p-6 border-b flex items-center justify-between">
                    <h3 className="text-lg font-bold">Öğrenci Sonuçları</h3>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input placeholder="Öğrenci ara..." className="pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary/20" />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Öğrenci No</th>
                                <th className="px-6 py-4">Ad Soyad</th>
                                <th className="px-6 py-4">Süre</th>
                                <th className="px-6 py-4">D / Y / N</th>
                                <th className="px-6 py-4 text-right">Puan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {classes.length === 0 ? (
                                <tr>
                                    <td className="px-6 py-4" colSpan={5}>Veri yok</td>
                                </tr>
                            ) : (
                                classes.map((cl: any, i: number) => (
                                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-slate-400">#{i + 1}</td>
                                        <td className="px-6 py-4 font-bold">{cl.name}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">-</td>
                                        <td className="px-6 py-4 font-medium">{(cl._count && cl._count.students) || 0} öğrenci</td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={cn(
                                                "px-3 py-1 rounded-full text-sm font-black",
                                                "bg-green-100 text-green-700"
                                            )}>
                                                -
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    )
}
