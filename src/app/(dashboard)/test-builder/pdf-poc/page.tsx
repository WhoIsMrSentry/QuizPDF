'use client'

import React, { useRef } from 'react'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'

  const sampleQuestions = Array.from({length: 10}).map((_,i)=>({
  id: i+1,
  stem: `Soru ${i+1}: Bu bir örnek sorudur. Aşağıdaki seçeneklerden doğru olanı işaretleyiniz.`,
  options: ['A','B','C','D','E']
}))

export default function PdfPocPage(){
  const ref = useRef<HTMLDivElement | null>(null)

  const generatePdf = async () => {
    if (!ref.current) return
    const element = ref.current
    // render using html2canvas then add to jspdf
    const canvas = await html2canvas(element, { scale: 2 })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
    const imgProps = pdf.getImageProperties(imgData)
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`test-${Date.now()}.pdf`)
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">PDF PoC - Basit Tek Sayfa</h1>
      <div className="flex gap-4 mb-4">
        <button onClick={generatePdf} className="px-4 py-2 rounded bg-indigo-600 text-white">PDF Oluştur ve İndir</button>
      </div>

      <div ref={ref} className="p-6 bg-white rounded shadow max-w-3xl">
        <header className="mb-4">
          <h2 className="text-lg font-bold">Deneme Sınavı - PDF Örneği</h2>
          <p className="text-sm text-muted-foreground">Sorular basit formatta gösteriliyor. Bu önizleme PDF&apos;e dönüştürülür.</p>
        </header>
        <ol className="list-decimal ml-6 space-y-4">
          {sampleQuestions.map(q => (
            <li key={q.id}>
              <div className="font-medium">{q.stem}</div>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {q.options.map((opt) => (
                  <div key={opt} className="p-3 border rounded text-center">{opt}</div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
