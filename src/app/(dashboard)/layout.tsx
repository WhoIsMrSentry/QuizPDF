'use client'

import React from 'react'
import { LayoutDashboard, FileText, Users, BarChart3, Settings as SettingsIcon, LogOut } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    const navItems = [
        { name: 'Soru Havuzu', href: '/question-bank', icon: LayoutDashboard },
        { name: 'Test Hazırla', href: '/test-builder', icon: FileText },
        { name: 'Sınıflarım', href: '/classes', icon: Users },
        { name: 'İstatistikler', href: '/analytics', icon: BarChart3 },
        { name: 'Ayarlar', href: '/settings', icon: SettingsIcon },
    ]

    return (
        <div className="flex h-screen bg-slate-50/50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r flex flex-col hidden md:flex">
                <div className="p-6 border-b">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">N</div>
                        <span className="text-xl font-bold tracking-tight text-slate-900">NeoTest</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all group",
                                pathname === item.href
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                                    : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", pathname === item.href ? "text-white" : "group-hover:text-indigo-600")} />
                            {item.name}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t">
                    <button
                        onClick={() => {
                            if (confirm('Çıkış yapmak istediğinize emin misiniz?')) {
                                window.location.href = '/login'
                            }
                        }}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all font-semibold"
                    >
                        <LogOut className="w-5 h-5" /> Çıkış Yap
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto custom-scrollbar">
                {children}
            </main>
        </div>
    )
}
