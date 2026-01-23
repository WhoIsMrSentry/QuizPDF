import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        let teacher = await prisma.teacher.findFirst()
        if (!teacher) {
            teacher = await prisma.teacher.create({
                data: { email: 'demo@propdf.com', name: 'Demo Teacher' }
            })
        }
        return NextResponse.json(teacher)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
    }
}

export async function PATCH(req: Request) {
    try {
        const data = await req.json()
        const teacher = await prisma.teacher.findFirst()
        if (!teacher) return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })

        const updated = await prisma.teacher.update({
            where: { id: teacher.id },
            data: {
                name: data.name,
                email: data.email
            }
        })
        return NextResponse.json(updated)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
    }
}
