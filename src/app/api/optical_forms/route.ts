import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabase.from('optical_forms').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return NextResponse.json(data)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch forms' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, examId, questionsCount, optionsCount, config } = body
    const { data, error } = await supabase.from('optical_forms').insert({ name, exam_id: examId, questions_count: questionsCount, options_count: optionsCount, config }).select().single()
    if (error) throw error
    return NextResponse.json(data)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to create form' }, { status: 500 })
  }
}
