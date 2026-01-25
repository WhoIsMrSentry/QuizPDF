"use client"

import React, { useEffect, useRef, useState } from 'react'
import { processOmrFromDataUrl } from '@/lib/omr/browser'

export default function MobileScannerPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [streamActive, setStreamActive] = useState(false)
  const [captured, setCaptured] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState<any>(null)

  useEffect(() => {
    async function start() {
      try {
        const constraints = { video: { facingMode: 'environment' }, audio: false }
        const stream = await navigator.mediaDevices.getUserMedia(constraints)
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
          setStreamActive(true)
        }
      } catch (e) {
        console.error('camera error', e)
      }
    }
    start()
    return () => {
      const tracks = (videoRef.current?.srcObject as MediaStream | null)?.getTracks() || []
      tracks.forEach(t => t.stop())
    }
  }, [])

  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
    setCaptured(dataUrl)
  }

  const sendForProcessing = async () => {
    if (!captured) return
    setProcessing(true)
    try {
      // First try client-side processing (faster, offline)
      try {
        const local = await processOmrFromDataUrl(captured)
        setResult({ source: 'client', data: local })
        setProcessing(false)
        return
      } catch (e) {
        console.warn('client OMR failed, falling back to server', e)
      }

      const res = await fetch('/api/omr/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: captured }) })
      const data = await res.json()
      setResult({ source: 'server', data })
    } catch (e) {
      console.error(e)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-white p-4">
      <h2 className="text-xl font-bold mb-4">Mobil Optik Tarayıcı (Önizleme)</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-black rounded overflow-hidden">
          <video ref={videoRef} className="w-full h-full object-cover" playsInline />
        </div>
        <div className="space-y-2">
          <div className="bg-slate-50 p-2 rounded">
            <canvas ref={canvasRef} className="w-full" />
          </div>
          <div className="flex gap-2">
            <button onClick={capture} className="px-4 py-2 bg-indigo-600 text-white rounded">Fotoğraf Çek</button>
            <button onClick={sendForProcessing} disabled={!captured || processing} className="px-4 py-2 bg-green-600 text-white rounded">{processing ? 'İşleniyor...' : 'Tarayıcıya Gönder'}</button>
            <button onClick={() => { setCaptured(null); setResult(null); }} className="px-4 py-2 bg-gray-200 rounded">Temizle</button>
          </div>
          {captured && (
            <div className="mt-2">
              <img src={captured} alt="Captured scan" className="w-full rounded border" />
            </div>
          )}
          {result && (
            <div className="mt-2 p-2 bg-white border rounded">
              <h4 className="font-bold">Tarama Sonucu</h4>
              <pre className="text-xs">{JSON.stringify(result, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
