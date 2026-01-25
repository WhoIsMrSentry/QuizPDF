import { NextResponse } from 'next/server'
import supabase from '../../../../lib/supabase'

export async function GET() {
  try {
    const listRes: any = await supabase.storage.from('scans').list('processed')
    if (listRes.error) return NextResponse.json({ error: listRes.error.message }, { status: 500 })

    const items = []
    for (const f of listRes.data || []) {
      const filePath = `processed/${f.name}`
      const signed = await supabase.storage.from('scans').createSignedUrl(filePath, 60)
      const originalName = f.name.replace(/\.json$/i, '')
      const imagePath = originalName
      const signedImage = await supabase.storage.from('scans').createSignedUrl(imagePath, 60).catch(() => ({ data: null }))

      // download json content if possible
      let content: any = null
      try {
        const dl: any = await supabase.storage.from('scans').download(filePath)
        if (!dl.error && dl.data) {
          const ab = await (dl.data as any).arrayBuffer()
          content = JSON.parse(Buffer.from(ab).toString())
        }
      } catch (e) { content = null }

      items.push({ name: f.name, path: filePath, url: signed?.data?.signedUrl || null, imageUrl: signedImage?.data?.signedUrl || null, content })
    }

    return NextResponse.json(items)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 })
  }
}
