import { NextResponse } from 'next/server'
import supabase from '../../../../lib/supabase'

export async function GET() {
  try {
    const listRes: any = await supabase.storage.from('scans').list('', { limit: 1000 })
    if (listRes.error) return NextResponse.json({ error: listRes.error.message }, { status: 500 })

    // Filter out processed folder and json metadata files
    const files = (listRes.data || []).filter((f: any) => {
      // Supabase may return folders as objects too; include only files
      if (f.name?.startsWith('processed')) return false
      if (f.name?.toLowerCase().endsWith('.json')) return false
      return true
    }).map((f: any) => ({ name: f.name, path: f.name }))

    // create signed urls where possible
    const items: any[] = []
    for (const f of files) {
      try {
        const signed = await supabase.storage.from('scans').createSignedUrl(f.path, 60)
        items.push({ ...f, url: signed?.data?.signedUrl || null })
      } catch (e) {
        items.push({ ...f, url: null })
      }
    }

    return NextResponse.json(items)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 })
  }
}
