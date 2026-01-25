import { NextResponse } from 'next/server'
import supabase from '../../../../lib/supabase'
import Jimp from 'jimp'
import os from 'os'
import path from 'path'
import fs from 'fs'
import { spawnSync } from 'child_process'

export async function POST(req: Request) {
  try {
    const payload = await req.json()
    const { path } = payload
    if (!path) return NextResponse.json({ error: 'missing path' }, { status: 400 })

    // download image from storage
    const { data, error } = await supabase.storage.from('scans').download(path)
    if (error || !data) return NextResponse.json({ error: error?.message || 'download failed' }, { status: 500 })

    const arrayBuffer = await (data as any).arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const img = await Jimp.read(buffer)

    img.grayscale()
    const w = img.bitmap.width
    const h = img.bitmap.height

    const step = Math.max(6, Math.floor(Math.min(w,h) / 200))
    const threshold = 150
    const points: { x: number, y: number }[] = []

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const color = Jimp.intToRGBA(img.getPixelColor(x, y))
        const intensity = color.r
        if (intensity < threshold) points.push({ x, y })
      }
    }

    // naive clustering
    const clusters: { xs: number[], ys: number[] }[] = []
    const distTol = Math.max(12, step * 1.5)
    for (const p of points) {
      let found = false
      for (const c of clusters) {
        const cx = c.xs.reduce((a,b)=>a+b,0)/c.xs.length
        const cy = c.ys.reduce((a,b)=>a+b,0)/c.ys.length
        const dx = cx - p.x
        const dy = cy - p.y
        if (Math.hypot(dx,dy) < distTol) { c.xs.push(p.x); c.ys.push(p.y); found = true; break }
      }
      if (!found) clusters.push({ xs: [p.x], ys: [p.y] })
    }

    const blobs = clusters.map(c => {
      const x = Math.round(c.xs.reduce((a,b)=>a+b,0)/c.xs.length)
      const y = Math.round(c.ys.reduce((a,b)=>a+b,0)/c.ys.length)
      const size = c.xs.length
      const estArea = size * (step * step)
      return { x, y, size, estArea }
    })


    const jimpResult = { path, width: w, height: h, blobs, sampleStep: step, pointsCount: points.length }

    // Try to run Python OpenCV worker if available for better detection
    const baseName = path.split('/').pop() || 'scan'
    let finalResult: any = jimpResult
    try {
      const scriptPath = path.join(process.cwd(), 'scripts', 'omr_worker.py')
      if (fs.existsSync(scriptPath)) {
        const tmpFile = path.join(os.tmpdir(), `${Date.now()}-${baseName}.png`)
        await fs.promises.writeFile(tmpFile, buffer)
        // try python, python3
        const pythonCmds = ['python', 'python3', 'py']
        let out: any = null
        for (const cmd of pythonCmds) {
          try {
            const spawnRes = spawnSync(cmd, [scriptPath, tmpFile], { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 })
            if (spawnRes && spawnRes.status === 0 && spawnRes.stdout) {
              out = spawnRes.stdout
              break
            }
            if (spawnRes && spawnRes.stderr) {
              // ignore and try next python binary
            }
          } catch (e) { /* ignore */ }
        }
        try { await fs.promises.unlink(tmpFile) } catch (e) {}
        if (out) {
          try { finalResult = JSON.parse(out) } catch (e) { finalResult = jimpResult }
        }
      }
    } catch (e) {
      finalResult = jimpResult
    }

    // upload result JSON back to storage under scans/processed/<originalname>.json
    const jsonPath = `processed/${baseName}.json`
    const uploadRes = await supabase.storage.from('scans').upload(jsonPath, Buffer.from(JSON.stringify(finalResult)), { upsert: true })

    // Optionally record as a submission if exam_id or student_id provided
    const examId = payload.exam_id || payload.examId || null
    const studentId = payload.student_id || payload.studentId || null
    let submissionInsert: any = null
    try {
      // Only insert submission when both IDs are provided
      if (examId && studentId) {
        const submission = {
          student_id: studentId,
          exam_id: examId,
          answers: { omr: finalResult },
          score: null,
        }
        const insertRes = await supabase.from('submissions').insert(submission)
        if (insertRes && (insertRes as any).error) {
          submissionInsert = { error: (insertRes as any).error.message }
        } else {
          submissionInsert = { ok: true, data: (insertRes as any).data }
        }
      } else {
        submissionInsert = { skipped: true }
      }
    } catch (e: any) {
      submissionInsert = { error: e?.message || String(e) }
    }

    const resp: any = { ok: true, result: finalResult, submissionInsert }
    if (uploadRes.error) resp.uploadError = uploadRes.error.message
    return NextResponse.json(resp)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 })
  }
}
