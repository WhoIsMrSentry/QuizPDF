'use client'

import React from 'react'
import { LayoutDashboard, FileText, Users, BarChart3, Settings as SettingsIcon, LogOut, ShieldCheck, Camera } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

import { useAuth } from '@/hooks/use-auth'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const { user, loading, fetchUser } = useAuth()
    const router = useRouter()

    useEffect(() => {
        fetchUser()
    }, [fetchUser])

        const navItems = [
        { name: 'Soru Havuzu', href: '/question-bank', icon: LayoutDashboard, roles: ['TEACHER', 'ADMIN'] },
            { name: 'Optik Okuyucu', href: '/ocr', icon: Camera, roles: ['TEACHER', 'ADMIN'] },
        { name: 'Test Hazırla', href: '/test-builder', icon: FileText, roles: ['TEACHER', 'ADMIN'] },
        { name: 'Sınıflarım', href: '/classes', icon: Users, roles: ['TEACHER', 'ADMIN'] },
        { name: 'İstatistikler', href: '/analytics', icon: BarChart3, roles: ['TEACHER', 'ADMIN'] },
        { name: 'Yönetim', href: '/admin', icon: ShieldCheck, roles: ['ADMIN'] },
        { name: 'Ayarlar', href: '/settings', icon: SettingsIcon, roles: ['TEACHER', 'ADMIN', 'STUDENT'] },
    ]

    const filteredNavItems = navItems.filter(item =>
        !user || item.roles.includes(user.role)
    )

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
                    {loading ? (
                        <div className="space-y-4 p-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        filteredNavItems.map((item) => (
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
                        ))
                    )}
                </nav>

                <div className="p-4 border-t">
                    <button
                        onClick={async () => {
                            if (!confirm('Çıkış yapmak istediğinize emin misiniz?')) return
                            try {
                                await fetch('/api/auth/logout', { method: 'POST' })
                            } catch (e) {
                                console.error('Logout failed', e)
                            }
                            window.location.href = '/login'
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
