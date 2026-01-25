import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { image } = body
    if (!image) return NextResponse.json({ error: 'No image' }, { status: 400 })

    // Save to Supabase Storage
    const bucket = 'scans'
    const fileName = `scan_${Date.now()}.jpg`
    const base64 = image.split(',')[1]
    const buffer = Buffer.from(base64, 'base64')

    const { data: upload, error: upErr } = await supabase.storage.from(bucket).upload(fileName, buffer, { contentType: 'image/jpeg' })
    if (upErr) {
      console.error('upload error', upErr)
      // fallback: return placeholder
      return NextResponse.json({ success: true, path: null, message: 'Uploaded failed, placeholder processing' })
    }

    const publicUrl = supabase.storage.from(bucket).getPublicUrl(upload.path).data.publicUrl

    // For now, return placeholder OMR result — real OMR pipeline will be async job
    const placeholder = {
      examId: null,
      processedAt: new Date().toISOString(),
      detected: {
        totalQuestions: 0,
        answers: {}
      },
      imageUrl: publicUrl
    }

    return NextResponse.json(placeholder)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}
