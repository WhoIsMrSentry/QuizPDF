import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { email, password, remember } = await req.json()
    if (!email || !password) return NextResponse.json({ error: 'E-posta ve şifre gereklidir.' }, { status: 400 })

    const { data, error } = await supabase.from('users').select('*').eq('email', email).limit(1)
    if (error) throw error
    const user = data && data.length > 0 ? data[0] : null
    if (!user || user.password_hash !== password) return NextResponse.json({ error: 'Hatalı e-posta veya şifre.' }, { status: 401 })

    const response = NextResponse.json({ success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
    // set cookie as session token (for prototype store user id)
    // If "remember" is true set a persistent cookie, otherwise create a session cookie.
    if (remember) {
      response.cookies.set('auth_token', user.id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 60 * 60 * 24 * 7, path: '/' })
    } else {
      // session cookie (no maxAge)
      response.cookies.set('auth_token', user.id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' })
    }
    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Giriş işlemi başarısız oldu.' }, { status: 500 })
  }
}
