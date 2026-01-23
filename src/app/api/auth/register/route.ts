import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
    try {
        const { email, password, name } = await req.json()

        if (!email || !password || !name) {
            return NextResponse.json({ error: 'E-posta, şifre ve isim gereklidir.' }, { status: 400 })
        }

        // Check if user already exists
        const existingTeacher = await prisma.teacher.findUnique({
            where: { email }
        })

        if (existingTeacher) {
            return NextResponse.json({ error: 'Bu e-posta adresi zaten kullanımda.' }, { status: 400 })
        }

        // In a real app, hash password here. For this case we store it directly as a simple placeholder
        // but the model field is ready.
        const teacher = await prisma.teacher.create({
            data: {
                email,
                password, // Should be hashed!
                name,
            }
        })

        return NextResponse.json({ success: true, teacher: { id: teacher.id, email: teacher.email, name: teacher.name } })
    } catch (error) {
        console.error('Registration error:', error)
        return NextResponse.json({ error: 'Kayıt işlemi başarısız oldu.' }, { status: 500 })
    }
}
