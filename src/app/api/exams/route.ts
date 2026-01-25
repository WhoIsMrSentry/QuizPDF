import supabase from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const data = await req.json()

        // find a teacher user (fallback to first user)
        const { data: teachers, error: tErr } = await supabase.from('users').select('id').limit(1)
        if (tErr) throw tErr
        const teacher = teachers && teachers.length > 0 ? teachers[0] : null
        if (!teacher) return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })

        const { data: exam, error: insertErr } = await supabase.from('exams').insert({ title: data.testName || 'Adsız Sınav', description: data.description, teacher_id: teacher.id, settings: data.settings, optical_form_config: data.opticalFormConfig }).select().single()
        if (insertErr) throw insertErr

        if (data.questions && data.questions.length > 0) {
            const { data: section, error: secErr } = await supabase.from('exam_sections').insert({ name: 'Genel', "order": 1, exam_id: exam.id }).select().single()
            if (secErr) throw secErr

            for (const [index, q] of data.questions.entries()) {
                const { error: qErr } = await supabase.from('question_in_exam').insert({ exam_section_id: section.id, question_id: q.id, "order": index + 1, points: q.points || 1.0 })
                if (qErr) console.warn('failed to attach question', qErr)
            }
        }

        return NextResponse.json(exam)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to create exam' }, { status: 500 })
    }
}
