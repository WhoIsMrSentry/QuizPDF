import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { email, password, name, role } = await req.json()
    if (!email || !password || !name || !role) return NextResponse.json({ error: 'E-posta, şifre, isim ve rol gereklidir.' }, { status: 400 })
    if (role === 'ADMIN') return NextResponse.json({ error: 'Bu yöntemle yönetici hesabı oluşturulamaz.' }, { status: 403 })

    const { data: existing, error: exErr } = await supabase.from('users').select('id').eq('email', email).limit(1)
    if (exErr) throw exErr
    if (existing && existing.length > 0) return NextResponse.json({ error: 'Bu e-posta adresi zaten kullanımda.' }, { status: 400 })

    // Note: passwords should be hashed; this is a simple implementation for prototype
    const { data, error } = await supabase.from('users').insert({ email, password_hash: password, name, role }).select().single()
    if (error) throw error

    return NextResponse.json({ success: true, user: { id: data.id, email: data.email, name: data.name, role: data.role } })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: 'Kayıt işlemi başarısız oldu.' }, { status: 500 })
  }
}
