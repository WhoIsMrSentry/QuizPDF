"use client"

import React, { useEffect, useState } from 'react'

export default function OmrReviewPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<any | null>(null)
  const [editingAnswers, setEditingAnswers] = useState<any>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info')

  const showMessage = (txt: string, type: 'success' | 'error' | 'info' = 'info') => {
    setMessageType(type)
    setMessage(txt)
    setTimeout(() => setMessage(null), 3500)
  }

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/omr/processed')
      const data = await res.json()
      setItems(data || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { fetchList() }, [])

  const openItem = (it: any) => {
    setSelected(it)
    setEditingAnswers(it.content || null)
  }

  const createSubmissionFromSelected = async () => {
    if (!selected) return
    try {
      const content = selected.content || {}
      const payload: any = {
        answers: { omr: content },
        score: content?.score ?? null
      }
      // try to pick student id if present in content
      payload.studentId = content?.submission?.student_id || content?.student_id || content?.studentId || content?.student?.id || null
      if (!payload.studentId && content?.student) payload.studentName = content.student

      const res = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await res.json()
      if (data?.error) return showMessage('Kayıt hatası: ' + JSON.stringify(data), 'error')
      // update local selected.content with returned submission id if present
      const sid = data?.id || data?.id || (data && data.id)
      if (sid) {
        const updated = { ...selected, content: { ...(selected.content||{}), submissionId: sid, submission: data } }
        setSelected(updated)
        // also update items list copy
        setItems(prev => prev.map(it => it.path === selected.path ? updated : it))
      }
      showMessage('Submission oluşturuldu', 'success')
    } catch (e:any) {
      showMessage('Hata: ' + (e?.message || String(e)), 'error')
    }
  }

  const saveCorrections = async () => {
    if (!selected) return
    // If submission id present in content, update it
    const submissionId = selected.content?.submissionId || selected.content?.submission?.id || null
    if (!submissionId) {
      showMessage("Bu işlemde submission id yok. Öncelikle worker submissions'a kaydetmiş olmalı.", 'info')
      return
    }
    const res = await fetch('/api/omr/update-submission', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ submissionId, updates: editingAnswers }) })
    const data = await res.json()
    if (data?.ok) showMessage('Güncellendi', 'success')
    else showMessage('Güncelleme hatası: ' + JSON.stringify(data), 'error')
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">OMR İşlem İncelemesi</h1>
      {message && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-2 rounded shadow ${messageType === 'success' ? 'bg-green-600 text-white' : messageType === 'error' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'}`}>
          {message}
        </div>
      )}
      <div className="flex gap-6">
        <div className="w-1/3 border rounded p-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold">İşlenmiş Taramalar</h3>
            <button onClick={fetchList} className="px-2 py-1 border rounded">Yenile</button>
          </div>
          {loading ? <div>Yükleniyor...</div> : (
            <div className="space-y-2 max-h-[70vh] overflow-auto">
              {items.map((it, i) => (
                <div key={i} className="p-2 border rounded hover:bg-slate-50 cursor-pointer" onClick={() => openItem(it)}>
                  <div className="text-sm font-medium">{it.name}</div>
                  <div className="text-xs text-muted-foreground">{it.imageUrl ? 'Görüntü mevcut' : 'Görüntü yok'}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 border rounded p-4">
          {!selected ? (
            <div>Bir öğe seçin</div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                {selected.imageUrl ? <img src={selected.imageUrl} alt="scan" className="w-full rounded" /> : <div className="p-12 bg-slate-50">Görüntü yok</div>}
              </div>
              <div>
                <h4 className="font-bold">İçerik / JSON</h4>
                <textarea aria-label="İşlem içeriği JSON" title="İşlem içeriği JSON" className="w-full h-[60vh] p-2 border rounded" value={JSON.stringify(editingAnswers, null, 2)} onChange={(e) => { try { setEditingAnswers(JSON.parse(e.target.value)) } catch (err) { setEditingAnswers(e.target.value) } }} />
                <div className="flex gap-2 mt-2 items-center">
                  <button onClick={saveCorrections} className="px-4 py-2 rounded bg-indigo-600 text-white">Kaydet</button>
                  <button onClick={() => { navigator.clipboard?.writeText(JSON.stringify(selected.content || {})); alert('Kopyalandı') }} className="px-4 py-2 rounded border">JSON Kopyala</button>
                  {selected.content?.submissionId || selected.content?.submission?.id ? (
                    <div className="ml-auto text-sm font-medium">Submission ID: <span className="font-bold">{selected.content?.submissionId || selected.content?.submission?.id}</span></div>
                  ) : (
                    <button onClick={createSubmissionFromSelected} className="ml-auto px-3 py-2 rounded bg-green-500 text-white">Submission Oluştur</button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
