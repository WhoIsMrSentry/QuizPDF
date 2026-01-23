'use client'

import React from 'react'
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

const data = [
    { name: 'Soru 1', dogru: 85, yanlis: 10, bos: 5 },
    { name: 'Soru 2', dogru: 70, yanlis: 25, bos: 5 },
    { name: 'Soru 3', dogru: 92, yanlis: 5, bos: 3 },
    { name: 'Soru 4', dogru: 45, yanlis: 40, bos: 15 },
    { name: 'Soru 5', dogru: 88, yanlis: 8, bos: 4 },
]

const pieData = [
    { name: '90-100', value: 5 },
    { name: '75-89', value: 12 },
    { name: '50-74', value: 8 },
    { name: '0-49', value: 3 },
]

const COLORS = ['#22c55e', '#3b82f6', '#eab308', '#ef4444']

export default function AnalyticsPage() {
    return (
        <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900">Sınav Analizi</h1>
                    <p className="text-slate-500 font-medium">Matematik Deneme Sınavı - 8/A Sınıfı</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 border-2 border-slate-100 rounded-2xl hover:bg-slate-50 font-black text-sm transition-all uppercase tracking-widest text-slate-600">
                        <FileSpreadsheet className="w-4 h-4 text-green-600" /> Excel
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 font-black text-sm transition-all shadow-xl shadow-indigo-100 uppercase tracking-widest">
                        <Download className="w-4 h-4" /> PDF Rapor
                    </button>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Sınıf Ortalaması', value: '74.5', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Katılımcı Sayısı', value: '28 / 30', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'En Yüksek Not', value: '98', icon: Award, color: 'text-green-600', bg: 'bg-green-50' },
                    { label: 'Ort. Bitirme Süresi', value: '32 dk', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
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
                            <BarChart data={data}>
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
                            <span className="text-3xl font-black text-slate-800">28</span>
                            <span className="text-xs font-bold text-muted-foreground uppercase">Öğrenci</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                        {pieData.map((item, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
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
                            {[
                                { no: '102', name: 'Ayşe Karan', time: '28 dk', results: '18 / 2 / 17.5', score: 92 },
                                { no: '145', name: 'Mehmet Öz', time: '35 dk', results: '12 / 8 / 10.0', score: 60 },
                                { no: '201', name: 'Zeynep Su', time: '40 dk', results: '20 / 0 / 20.0', score: 100 },
                            ].map((student, i) => (
                                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-slate-400">#{student.no}</td>
                                    <td className="px-6 py-4 font-bold">{student.name}</td>
                                    <td className="px-6 py-4 text-sm text-slate-500">{student.time}</td>
                                    <td className="px-6 py-4 font-medium">{student.results}</td>
                                    <td className="px-6 py-4 text-right">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-sm font-black",
                                            student.score > 80 ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                                        )}>
                                            {student.score}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    )
}
