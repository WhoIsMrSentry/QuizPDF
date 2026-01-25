'use client'

import React, { useState } from 'react'
import { processOmrFromDataUrl } from '@/lib/omr/browser'
import { Card } from '@/components/ui/card'
import { Download } from 'lucide-react'

export default function OmrTestSamplesPage() {
  const [files, setFiles] = useState<Array<{ name: string, dataUrl: string }>>([])
  const [results, setResults] = useState<any[]>([])
  const [running, setRunning] = useState(false)
  const [reports, setReports] = useState<any[]>([])

  const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || [])
    const read = await Promise.all(list.map(f => new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = rej
      r.readAsDataURL(f)
    }).then(data => ({ name: f.name, dataUrl: data }))))
    setFiles(read)
  }

  const runAll = async () => {
    if (!files.length) return
    setRunning(true)
    const out: any[] = []
    for (const f of files) {
      try {
        const r = await processOmrFromDataUrl(f.dataUrl)
        // quick mapping summary
        const mappingCount = r?.warpedInfo?.mapping?.length ?? 0
        const bubbles = r?.warpedInfo?.bubbles?.length ?? 0
        out.push({ file: f.name, mappingCount, bubbles, result: r })
      } catch (e:any) {
        out.push({ file: f.name, error: String(e) })
      }
    }
    setResults(out)
    setRunning(false)
  }

  const compareWithExpected = (expected:any[], actual:any[]) => {
    if (!expected || !expected.length) return { matched: 0, expected: 0, accuracy: 0 }
    const expByQ = new Map<string, any[]>()
    expected.forEach((e:any, idx:number)=>{
      const key = String(e.question || idx+1)
      const arr = expByQ.get(key) || []
      arr.push(e)
      expByQ.set(key, arr)
    })
    let matched = 0
    for (const a of (actual||[])) {
      const q = String(a.question || a.question)
      const arr = expByQ.get(q) || []
      // match by colIndex or by x position if provided
      const foundIndex = arr.findIndex((e:any)=> (e.colIndex !== undefined && a.colIndex !== undefined && e.colIndex === a.colIndex) || (e.x !== undefined && Math.abs((e.x||0)-(a.bubble?.x||a.x||0))<10))
      if (foundIndex >= 0) { matched++; arr.splice(foundIndex,1) }
    }
    const expectedCount = expected.length
    const accuracy = expectedCount ? Math.round((matched/expectedCount)*100) : 0
    return { matched, expected: expectedCount, accuracy }
  }

  const downloadAllJson = () => {
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `omr-test-results-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const downloadSingle = (item:any) => {
    const blob = new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${item.file || 'result'}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">OMR Mapping Test Samples</h1>
      <div className="mb-4 flex items-center gap-4">
        <label className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded cursor-pointer">
          <input onChange={onFiles} type="file" multiple accept="image/*,application/pdf" className="hidden" />
          Select images
        </label>
        <button onClick={runAll} disabled={running || !files.length} className="px-3 py-2 rounded bg-green-600 text-white">Run on all</button>
        <button onClick={downloadAllJson} disabled={!results.length} className="px-3 py-2 rounded border flex items-center gap-2"><Download className="w-4 h-4"/>Download all JSON</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {files.map((f, i) => (
          <Card key={i} className="p-3">
            <div className="flex gap-4">
              <img src={f.dataUrl} alt={f.name} className="w-36 h-36 object-contain bg-slate-50 rounded" />
              <div>
                <div className="font-bold">{f.name}</div>
                <div className="text-sm text-muted-foreground">{results[i]?.error ? 'Error' : `Mapping: ${results[i]?.mappingCount ?? '-'} / Bubbles: ${results[i]?.bubbles ?? '-'}`}</div>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  <div className="flex gap-2">
                    <button onClick={async ()=>{ const r = results[i] ?? {}; downloadSingle(r || { file: f.name, note: 'not processed yet' }) }} className="px-3 py-2 rounded border text-sm">Download JSON</button>
                    <button onClick={async ()=>{
                      // run process if not present
                      let r = results[i]
                      if (!r || !r.result) {
                        setRunning(true)
                        try { const res = await processOmrFromDataUrl(f.dataUrl); r = { file: f.name, mappingCount: res?.warpedInfo?.mapping?.length ?? 0, bubbles: res?.warpedInfo?.bubbles?.length ?? 0, result: res }; const copy = [...results]; copy[i]=r; setResults(copy) } catch(e){ r = { file: f.name, error: String(e) } }
                        setRunning(false)
                      }
                      // open prompt to paste expected mapping
                      const txt = prompt('Beklenen mapping JSON (array of {question, colIndex, x}):')
                      let expected = []
                      try { expected = txt ? JSON.parse(txt) : [] } catch(e){ alert('Invalid JSON'); return }
                      const cmp = compareWithExpected(expected, r?.result?.warpedInfo?.mapping || [])
                      const rep = { file: f.name, comparison: cmp, expectedSample: expected }
                      setReports(prev => { const np = [...prev]; np[i]=rep; return np })
                      alert(`Karşılaştırma tamamlandı — Doğruluk: ${cmp.accuracy}% (${cmp.matched}/${cmp.expected})`)
                    }} className="px-3 py-2 rounded border text-sm">Compare</button>
                  </div>
                  {reports[i] ? <div className="text-xs text-muted-foreground">Son rapor: {reports[i].comparison.accuracy}% ({reports[i].comparison.matched}/{reports[i].comparison.expected})</div> : null}
                </div>
                
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6">
        {results.length ? (
          <div>
            <h3 className="font-bold mb-2">Results</h3>
            <pre className="p-3 bg-slate-50 rounded max-h-[60vh] overflow-auto text-xs">{JSON.stringify(results, null, 2)}</pre>
            {reports.length ? (
              <>
                <h4 className="font-bold mt-4">Reports</h4>
                <pre className="p-3 bg-slate-50 rounded max-h-[40vh] overflow-auto text-xs">{JSON.stringify(reports, null, 2)}</pre>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
