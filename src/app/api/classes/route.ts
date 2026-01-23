import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const classes = await prisma.classroom.findMany({
            include: {
                _count: {
                    select: { students: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(classes)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch classes' }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const { name, grade } = await req.json()

        // Hardcoded demo teacher for now
        let teacher = await prisma.teacher.findFirst()
        if (!teacher) {
            teacher = await prisma.teacher.create({
                data: { email: 'demo@propdf.com', name: 'Demo Teacher' }
            })
        }

        const classroom = await prisma.classroom.create({
            data: {
                name,
                grade,
                teacherId: teacher.id,
                accessCode: Math.random().toString(36).substring(2, 8).toUpperCase()
            }
        })
        return NextResponse.json(classroom)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to create class' }, { status: 500 })
    }
}
