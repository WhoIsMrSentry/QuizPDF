import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json()

        if (!email || !password) {
            return NextResponse.json({ error: 'E-posta ve şifre gereklidir.' }, { status: 400 })
        }

        const teacher = await prisma.teacher.findUnique({
            where: { email }
        })

        if (!teacher || teacher.password !== password) {
            return NextResponse.json({ error: 'Hatalı e-posta veya şifre.' }, { status: 401 })
        }

        // Success - In a real app, set a JWT cookie here
        const response = NextResponse.json({
            success: true,
            user: { id: teacher.id, email: teacher.email, name: teacher.name }
        })

        // Set a mock auth cookie for demo purposes
        response.cookies.set('auth_token', 'demo_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
        })

        return response
    } catch (error) {
        console.error('Login error:', error)
        return NextResponse.json({ error: 'Giriş işlemi başarısız oldu.' }, { status: 500 })
    }
}
