import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const data = await req.json()

        // Find teacher
        const teacher = await prisma.teacher.findFirst()
        if (!teacher) return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })

        const exam = await prisma.exam.create({
            data: {
                title: data.testName || 'Adsız Sınav',
                description: data.description,
                teacherId: teacher.id,
                settings: data.settings,
                opticalFormConfig: data.opticalFormConfig
            }
        })

        // Add questions to exam
        if (data.questions && data.questions.length > 0) {
            const section = await prisma.examSection.create({
                data: {
                    name: 'Genel',
                    order: 1,
                    examId: exam.id
                }
            })

            for (const [index, q] of data.questions.entries()) {
                await prisma.questionInExam.create({
                    data: {
                        examSectionId: section.id,
                        questionId: q.id,
                        order: index + 1,
                        points: q.points || 1.0
                    }
                })
            }
        }

        return NextResponse.json(exam)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to create exam' }, { status: 500 })
    }
}
