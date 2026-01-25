'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Mail, Lock, User, ArrowRight, Loader2, ShieldCheck } from 'lucide-react'

export default function RegisterPage() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [role, setRole] = useState<'TEACHER' | 'STUDENT'>('TEACHER')

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const name = formData.get('name')
        const email = formData.get('email')
        const password = formData.get('password')

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Kayıt yapılamadı.')
            }

            window.location.href = '/login'
        } catch (err: any) {
            setError(err.message)
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <Link href="/" className="flex justify-center items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-100">N</div>
                    <span className="text-2xl font-black tracking-tight text-slate-900">NeoTest</span>
                </Link>
                <h2 className="mt-6 text-center text-3xl font-black text-slate-900 tracking-tight">
                    Ücretsiz Kayıt Olun
                </h2>
                <p className="mt-2 text-center text-sm text-slate-500 font-medium">
                    Daha akıllı sınavlar hazırlamaya hemen başlayın.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-2xl shadow-slate-200/50 sm:rounded-[32px] sm:px-10 border border-slate-100">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-bold rounded-2xl flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                            {error}
                        </div>
                    )}
                    <form className="space-y-5" onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            <label className="text-sm font-bold text-slate-700">Hesap Türü</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setRole('TEACHER')}
                                    className={`py-3 px-4 rounded-2xl border-2 transition-all font-bold text-sm ${role === 'TEACHER'
                                            ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-lg shadow-indigo-100'
                                            : 'border-slate-100 text-slate-400 hover:border-indigo-100'
                                        }`}
                                >
                                    Öğretmen
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('STUDENT')}
                                    className={`py-3 px-4 rounded-2xl border-2 transition-all font-bold text-sm ${role === 'STUDENT'
                                            ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-lg shadow-indigo-100'
                                            : 'border-slate-100 text-slate-400 hover:border-indigo-100'
                                        }`}
                                >
                                    Öğrenci
                                </button>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="name" className="block text-sm font-bold text-slate-700">
                                Ad Soyad
                            </label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    className="appearance-none block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-2xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 font-medium transition-all"
                                    placeholder="Ahmet Yılmaz"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-bold text-slate-700">
                                E-posta Adresi
                            </label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    className="appearance-none block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-2xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 font-medium transition-all"
                                    placeholder="ahmet@okul.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-bold text-slate-700">
                                Şifre
                            </label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    className="appearance-none block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-2xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 font-medium transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div className="flex items-start">
                            <div className="flex items-center h-5">
                                <input
                                    id="terms"
                                    name="terms"
                                    type="checkbox"
                                    required
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                                />
                            </div>
                            <div className="ml-3 text-sm">
                                <label htmlFor="terms" className="font-medium text-slate-500">
                                    <a href="#" className="font-bold text-indigo-600 hover:text-indigo-500">Kullanım Koşulları</a>'nı ve <a href="#" className="font-bold text-indigo-600 hover:text-indigo-500">Gizlilik Politikası</a>'nı kabul ediyorum.
                                </label>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-2xl shadow-xl shadow-indigo-100 text-lg font-black text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : (
                                    <span className="flex items-center gap-2">KAYIT OL <ArrowRight className="w-5 h-5" /></span>
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-50 flex items-center justify-center gap-2 text-xs text-slate-400 font-bold uppercase tracking-widest">
                        <ShieldCheck className="w-4 h-4 text-green-500" /> Verileriniz Güvenle Saklanır
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-500 font-medium">
                            Zaten bir hesabınız var mı?{' '}
                            <Link href="/login" className="font-black text-indigo-600 hover:text-indigo-500">
                                GİRİŞ YAPIN
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
