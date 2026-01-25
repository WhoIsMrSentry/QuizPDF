import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'

export async function GET() {
  try {
    const [{ data: cls, error: clsErr, count: clsCount }, { data: teachers, error: tErr, count: tCount }, { data: students, error: sErr, count: sCount }, { data: exams, error: eErr, count: eCount }] = await Promise.all([
      supabase.from('classrooms').select('id', { count: 'exact' }),
      supabase.from('users').select('id', { count: 'exact' }).eq('role', 'TEACHER'),
      supabase.from('students').select('id', { count: 'exact' }),
      supabase.from('exams').select('id', { count: 'exact' })
    ])

    return NextResponse.json({
      totalInstitutions: (cls && cls.length) || 0,
      totalTeachers: (teachers && teachers.length) || 0,
      totalStudents: (students && students.length) || 0,
      activeExams: (exams && exams.length) || 0
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
