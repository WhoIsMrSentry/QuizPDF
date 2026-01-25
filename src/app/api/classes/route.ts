import supabase from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const { data, error } = await supabase.from('classrooms').select('*, students(id)').order('createdAt', { ascending: false })
        if (error) throw error

        const normalized = (data || []).map((c: any) => ({
            ...c,
            _count: { students: Array.isArray(c.students) ? c.students.length : 0 }
        }))
        return NextResponse.json(normalized)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to fetch classes' }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const { name, grade } = await req.json()
        // Find a teacher user in the DB
        const { data: teachers, error: teacherErr } = await supabase.from('users').select('*').eq('role', 'TEACHER').limit(1)
        if (teacherErr) throw teacherErr

        let teacher = teachers && teachers.length > 0 ? teachers[0] : null
        if (!teacher) {
            const insert = await supabase.from('users').insert({ email: 'demo@propdf.com', name: 'Demo Teacher', role: 'TEACHER' }).select().single()
            if (insert.error) throw insert.error
            teacher = insert.data
        }

        const accessCode = Math.random().toString(36).substring(2, 8).toUpperCase()
        const { data: classroom, error: classErr } = await supabase.from('classrooms').insert({ name, grade, teacherId: teacher.id, accessCode }).select().single()
        if (classErr) throw classErr
        return NextResponse.json(classroom)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to create class' }, { status: 500 })
    }
}
