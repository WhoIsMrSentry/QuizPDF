import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    // body should contain: examId, studentId (or student info), answers, startTime, endTime
    const { examId, studentId, studentName, answers, startTime, endTime, score } = body

    let sid = studentId
    if (!sid && studentName) {
      const insert = await supabase.from('students').insert({ name: studentName }).select().single()
      if (insert.error) throw insert.error
      sid = insert.data.id
    }

    const { data, error } = await supabase.from('submissions').insert({ student_id: sid, exam_id: examId, answers, start_time: startTime, end_time: endTime, score }).select().single()
    if (error) throw error
    return NextResponse.json(data)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to save submission' }, { status: 500 })
  }
}
