import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const { name, studentNo, classroomId } = await req.json()
        const student = await prisma.student.create({
            data: {
                name,
                studentNo,
                classroomId
            }
        })
        return NextResponse.json(student)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to add student' }, { status: 500 })
    }
}
