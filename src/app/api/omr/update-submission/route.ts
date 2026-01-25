import { NextResponse } from 'next/server'
import supabase from '../../../../lib/supabase'

export async function POST(req: Request) {
  try {
    const payload = await req.json()
    const { submissionId, updates } = payload
    if (!submissionId || !updates) return NextResponse.json({ error: 'submissionId and updates required' }, { status: 400 })

    const res: any = await supabase.from('submissions').update({ answers: updates }).eq('id', submissionId)
    if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 })
    return NextResponse.json({ ok: true, data: res.data })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 })
  }
}
