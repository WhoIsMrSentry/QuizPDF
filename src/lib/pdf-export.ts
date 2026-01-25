import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import QRCode from 'qrcode'

export class PDFExportService {
    static async generateExam(questions: any[], settings: any) {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
        })

        const margin = settings.marginMm || 20
        const pageWidth = 210
        const pageHeight = 297
        const contentWidth = pageWidth - (margin * 2)

        // Header
        doc.setFontSize(16)
        doc.text(settings.schoolName.toUpperCase(), pageWidth / 2, margin, { align: 'center' })

        doc.setFontSize(12)
        const title = settings.testName + (settings.testType ? ` — ${settings.testType}` : '')
        doc.text(title, pageWidth / 2, margin + 8, { align: 'center' })

        doc.setFontSize(10)
        const headerInfo = `${settings.teacherName} | ${settings.className}-${settings.branchName} | Grup: ${settings.groupName}`
        doc.text(headerInfo, pageWidth / 2, margin + 14, { align: 'center' })

        doc.setLineWidth(0.5)
        doc.line(margin, margin + 18, pageWidth - margin, margin + 18)

        let currentY = margin + 25
        const columns = settings.columns || 1
        const colWidth = (contentWidth - (columns > 1 ? 10 : 0)) / columns

        // This is a simplified version. Real implementation would handle image rendering and page breaks.
        questions.forEach((q, index) => {
            if (currentY > pageHeight - margin - 30) {
                doc.addPage()
                currentY = margin
            }

            doc.setFontSize(11)
            doc.text(`${index + 1}.`, margin, currentY)

            // If we had text content, we'd wrap it here.
            // If we had images, we'd addImage them here.

            currentY += (settings.spacingMm || 10) + 20
        })

        if (settings.showOpticalForm) {
            doc.addPage()
            doc.text('CEVAP ANAHTARI', margin, margin)

            const cfg = settings.opticalFormConfig || {}
            const includeName = !!cfg.includeStudentName
            const includeNo = !!cfg.includeStudentNo
            const bubbleSizePx = cfg.bubbleSize || 14
            const bubbleSize = bubbleSizePx * 0.264583 // px -> mm
            const gap = 4 // mm gap between bubbles

            // Draw fiducial markers (black squares in corners) for phone alignment
            const fidSize = 8
            doc.setFillColor(0, 0, 0)
            doc.rect(margin - 4, margin - 4, fidSize, fidSize, 'F')
            doc.rect(pageWidth - margin - fidSize + 4, margin - 4, fidSize, fidSize, 'F')
            doc.rect(margin - 4, pageHeight - margin - fidSize + 4, fidSize, fidSize, 'F')

            let y = margin + 12
            if (includeName) {
                doc.setFontSize(10)
                doc.text('Ad Soyad: ________________________________', margin + fidSize + 6, y)
                y += 8
            }
            if (includeNo) {
                doc.setFontSize(10)
                doc.text('Öğrenci No: ____________', margin + fidSize + 6, y)
                y += 10
            }

            // Questions grid
            const questionsCount = questions.length || 0
            const perRow = (cfg.questionsPerRow && cfg.questionsPerRow > 0) ? cfg.questionsPerRow : 5
            const options = settings.opticalOptions === 5 ? 5 : 4
            const cols = perRow
            const rows = Math.ceil(questionsCount / cols) || 1

            let qIndex = 0
            const startX = margin + fidSize + 6
            for (let r = 0; r < rows; r++) {
                let x = startX
                for (let c = 0; c < cols; c++) {
                    if (qIndex >= questionsCount) break

                    // Draw question number
                    doc.setFontSize(9)
                    doc.text(String(qIndex + 1), x, y + bubbleSize / 2)

                    // Draw labeled bubbles A,B,C,D,(E)
                    let bx = x + 6
                    const labels = ['A','B','C','D', ...(options===5?['E']:[])]
                    for (let o = 0; o < labels.length; o++) {
                        // circle
                        doc.setDrawColor(80)
                        doc.circle(bx + bubbleSize / 2, y - bubbleSize / 2 + 2, bubbleSize / 2, 'S')
                        // label under bubble
                        doc.setFontSize(7)
                        doc.text(labels[o], bx + bubbleSize / 2 - 1.5, y + bubbleSize / 2 + 3)
                        bx += bubbleSize + gap
                    }

                    x += (bubbleSize + gap) * (labels.length + 1) + 12
                    qIndex++
                }
                y += bubbleSize + 10
                if (y > pageHeight - margin - 20) {
                    doc.addPage()
                    y = margin + 12
                }
            }

            // Embed machine-readable JSON metadata as small rotated text and also QR code
            const meta = {
                examTitle: settings.testName,
                examType: settings.testType,
                questions: questionsCount,
                options: options,
                timestamp: new Date().toISOString()
            }
            doc.setFontSize(6)
            doc.text(JSON.stringify(meta), margin, pageHeight - margin + 6, { angle: 90 })

            try {
                const qrData = JSON.stringify({ examId: settings.examId || null, ...meta })
                const qrPng = await QRCode.toDataURL(qrData, { margin: 0, width: 200 })
                // addImage requires base64 data without prefix
                const base64 = qrPng.split(',')[1]
                const qrSizeMm = 25
                doc.addImage(base64, 'PNG', pageWidth - margin - qrSizeMm, pageHeight - margin - qrSizeMm, qrSizeMm, qrSizeMm)
            } catch (e) {
                console.warn('Failed to generate QR', e)
            }
        }

        doc.save(`${settings.testName}.pdf`)
    }
}
