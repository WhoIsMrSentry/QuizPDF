import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const res = NextResponse.json({ success: true })
    // clear cookie
    res.cookies.set('auth_token', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 })
    return res
  } catch (e) {
    return NextResponse.json({ error: 'Logout failed' }, { status: 500 })
  }
}
