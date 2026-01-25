'use client'

import React from 'react'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { Card } from '@/components/ui/card'

const sampleQuestions = Array.from({length: 20}).map((_,i)=>({
  id: i+1,
  stem: `Soru ${i+1}: Bu bir örnek sorudur. Aşağıdaki seçeneklerden doğru olanı işaretleyiniz.`,
  options: ['A','B','C','D','E']
}))

interface Question { id: number; stem: string; options: string[] }

export default function PdfBookletPage(){
  const chunk = <T,>(arr: T[], size:number): T[][] => {
    const out: T[][] = []
    for (let i=0;i<arr.length;i+=size) out.push(arr.slice(i,i+size))
    return out
  }

  const generateBooklet = async () => {
    const columns = 2
    const rows = 3
    const perPage = columns * rows // e.g., 6
    const pages = chunk(sampleQuestions, perPage)
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' })

    for (let p = 0; p < pages.length; p++) {
      // create an offscreen element for this page
      const wrapper = document.createElement('div')
      wrapper.style.width = '794px' // approx A4 @ 96dpi: 8.27in *96 = ~794
      wrapper.style.padding = '24px'
      wrapper.style.boxSizing = 'border-box'
      wrapper.style.fontFamily = 'Arial, sans-serif'
      wrapper.style.background = '#fff'

      // render grid
      const grid = document.createElement('div')
      grid.style.display = 'grid'
      grid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`
      grid.style.gap = '12px'

      pages[p].forEach((q: Question) => {
        const item = document.createElement('div')
        item.style.border = '1px solid #ddd'
        item.style.padding = '8px'
        item.style.borderRadius = '6px'
        const title = document.createElement('div')
        title.style.fontWeight = '700'
        title.style.marginBottom = '6px'
        title.textContent = q.stem
        item.appendChild(title)
        const opts = document.createElement('div')
        opts.style.display = 'grid'
        opts.style.gridTemplateColumns = `repeat(${q.options.length}, 1fr)`
        opts.style.gap = '6px'
        q.options.forEach((o: string)=>{
          const oc = document.createElement('div')
          oc.style.border = '1px solid #eee'
          oc.style.padding = '8px'
          oc.style.textAlign = 'center'
          oc.textContent = o
          opts.appendChild(oc)
        })
        item.appendChild(opts)
        grid.appendChild(item)
      })

      wrapper.appendChild(grid)
      document.body.appendChild(wrapper)
      // render
      // use scale to improve resolution
      // limit width to pdf page size
      const canvas = await html2canvas(wrapper, { scale: 2 })
      const imgData = canvas.toDataURL('image/png')
      const imgProps = pdf.getImageProperties(imgData)
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
      if (p > 0) pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      document.body.removeChild(wrapper)
    }

    pdf.save(`booklet-${Date.now()}.pdf`)
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">PDF Booklet PoC</h1>
      <div className="mb-4">
        <button onClick={generateBooklet} className="px-3 py-2 rounded bg-indigo-600 text-white">Booklet PDF Oluştur</button>
      </div>

      <Card className="p-4">
        <h3 className="font-bold mb-2">Örnek Sorular (önizleme amaçlı)</h3>
        <ol className="list-decimal ml-6 space-y-4">
          {sampleQuestions.map(q=> (
            <li key={q.id}>
              <div className="font-medium">{q.stem}</div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  )
}
