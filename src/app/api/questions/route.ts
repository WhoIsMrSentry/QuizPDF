import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const questions = await prisma.question.findMany({
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(questions)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const data = await req.json()
        const question = await prisma.question.create({
            data: {
                content: data.content,
                imageUrl: data.imageUrl,
                correctAnswer: data.correctAnswer,
                type: data.type || 'MULTIPLE_CHOICE'
            }
        })
        return NextResponse.json(question)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to save question' }, { status: 500 })
    }
}

export async function DELETE(req: Request) {
    try {
        const { id } = await req.json()
        await prisma.question.delete({ where: { id } })
        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 })
    }
}
