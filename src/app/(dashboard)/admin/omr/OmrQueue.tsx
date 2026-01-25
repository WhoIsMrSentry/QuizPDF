"use client"

import React, { useEffect, useState } from 'react'

export function OmrQueue() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchQueue = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/omr/unprocessed')
      const data = await res.json()
      setItems(data || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { fetchQueue() }, [])

  const processItem = async (path: string) => {
    if (!confirm('Bu dosyayı işlemek istiyor musunuz?')) return
    try {
      const res = await fetch('/api/omr/worker', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path }) })
      const data = await res.json()
      alert('İşlendi: ' + JSON.stringify(data?.result?.path || data))
      fetchQueue()
    } catch (e) { console.error(e); alert('İşleme hatası') }
  }

  return (
    <div>
      <div className="text-sm text-slate-500 mb-3">İşlenmemiş taramalar ({items.length})</div>
      {loading ? <div>Yükleniyor...</div> : (
        <div className="space-y-2 max-h-52 overflow-auto">
          {items.map((it, i) => (
            <div key={i} className="flex items-center justify-between p-2 border rounded">
              <div>
                <div className="font-medium text-sm">{it.name}</div>
                <div className="text-xs text-muted-foreground">{it.url ? 'Görüntü' : 'URL yok'}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => window.open(it.url, '_blank')} disabled={!it.url} className="px-3 py-1 border rounded text-sm">Önizle</button>
                <button onClick={() => processItem(it.path)} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm">İşle</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
