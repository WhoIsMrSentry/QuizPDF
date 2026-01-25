import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'

// Returns aggregated analytics: score distribution and per-question correct/incorrect counts
export async function GET() {
  try {
    const { data: submissions, error: subErr } = await supabase.from('submissions').select('id,score,answers')
    if (subErr) throw subErr

    // Score distribution
    const ranges = { '90-100': 0, '75-89': 0, '50-74': 0, '0-49': 0 }
    const scores: number[] = []
    for (const s of submissions || []) {
      const sc = typeof s.score === 'number' ? s.score : null
      if (sc === null) continue
      scores.push(sc)
      if (sc >= 90) ranges['90-100'] += 1
      else if (sc >= 75) ranges['75-89'] += 1
      else if (sc >= 50) ranges['50-74'] += 1
      else ranges['0-49'] += 1
    }

    // Question stats: attempt to infer question ids from submissions' answers keys
    const questionCounts: Record<string, { correct: number; incorrect: number; blank: number; attempts: number }> = {}

    // Fetch questions to get correctAnswer map
    const { data: questions, error: qErr } = await supabase.from('questions').select('id,correctAnswer')
    if (qErr) throw qErr
    const correctMap: Record<string, any> = {}
    for (const q of questions || []) correctMap[q.id] = q.correctAnswer

    for (const s of submissions || []) {
      const answers = s.answers || {}
      for (const qid of Object.keys(answers)) {
        if (!questionCounts[qid]) questionCounts[qid] = { correct: 0, incorrect: 0, blank: 0, attempts: 0 }
        const ans = answers[qid]
        if (ans === null || ans === '' || ans === undefined) {
          questionCounts[qid].blank += 1
        } else {
          questionCounts[qid].attempts += 1
          const correct = correctMap[qid]
          if (correct !== undefined && correct !== null && ans === correct) questionCounts[qid].correct += 1
          else questionCounts[qid].incorrect += 1
        }
      }
    }

    const questionData = Object.keys(questionCounts).map((qid, i) => ({ name: `Soru ${i + 1}`, dogru: Math.round((questionCounts[qid].correct / Math.max(1, questionCounts[qid].attempts)) * 100), yanlis: questionCounts[qid].incorrect, bos: questionCounts[qid].blank }))

    const pieData = Object.entries(ranges).map(([name, value]) => ({ name, value }))

    return NextResponse.json({ questionData, pieData, totalStudents: scores.length })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to compute analytics' }, { status: 500 })
  }
}
