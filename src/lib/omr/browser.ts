// Lightweight browser-side OMR helpers using OpenCV.js (PoC)
// Loads OpenCV.js dynamically and exposes a function to run a simple OMR pipeline.

export function loadOpenCv(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).cv) return resolve()
    const script = document.createElement('script')
    script.src = 'https://docs.opencv.org/4.x/opencv.js'
    script.async = true
    script.onload = () => {
      const check = () => {
        if ((window as any).cv && (window as any).cv.Mat) return resolve()
        setTimeout(check, 50)
      }

      function loadScript(url: string): Promise<void> {
        return new Promise((resolve, reject) => {
          if ((window as any).jsQR && url.includes('jsqr')) return resolve()
          const s = document.createElement('script')
          s.src = url
          s.async = true
          s.onload = () => resolve()
          s.onerror = () => reject(new Error('Failed to load ' + url))
          document.body.appendChild(s)
        })
      }
      check()
    }
    script.onerror = reject
    document.body.appendChild(script)
  })
}

// Improve OMR pipeline: find fiducials, compute perspective transform, warp,
// detect circular bubbles via contour filtering, cluster into rows/cols.
export async function processOmrFromDataUrl(dataUrl: string, options?: {
  bubbleFillThreshold?: number,
  rowTolerance?: number,
  minBubbleArea?: number,
  adaptiveBlockSize?: number,
  adaptiveC?: number,
  questionsPerRow?: number,
  gridOrder?: 'row-major' | 'column-major'
}) {
  const cfg = {
    bubbleFillThreshold: 0.25,
    rowTolerance: 12,
    minBubbleArea: 80,
    adaptiveBlockSize: 31,
    adaptiveC: 10,
    questionsPerRow: options?.questionsPerRow || null,
    gridOrder: options?.gridOrder || 'row-major',
    ...(options || {})
  }
  await loadOpenCv()
  const cv = (window as any).cv

  const img = document.createElement('img')
  img.src = dataUrl
  await new Promise((res) => { img.onload = res })

  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0)

  let src: any = null
  let gray: any = null

  // Normalize and blur mats will be created after reading src
  const blur = new cv.Mat()

  // Adaptive threshold to highlight bubbles and fiducials
  const thresh = new cv.Mat()

  // Find contours
  const contours = new cv.MatVector()
  const hierarchy = new cv.Mat()

  try {
    src = cv.imread(canvas)
    gray = new cv.Mat()
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)

    // Gaussian blur
    cv.GaussianBlur(gray, blur, new cv.Size(5,5), 0)

    // Adaptive threshold
    cv.adaptiveThreshold(blur, thresh, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY_INV, cfg.adaptiveBlockSize, cfg.adaptiveC)

    cv.findContours(thresh, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
  } catch (err) {
    // failed to read image into OpenCV mats
    // cleanup any partially created mats
    try { if (src) src.delete() } catch(_){}
    try { if (gray) gray.delete() } catch(_){}
    try { blur.delete() } catch(_){}
    try { thresh.delete() } catch(_){}
    try { contours.delete() } catch(_){}
    try { hierarchy.delete() } catch(_){}
    throw err
  }

  const fiducials: any[] = []
  const bubbles: any[] = []

  for (let i = 0; i < contours.size(); i++) {
    const cnt = contours.get(i)
    const area = cv.contourArea(cnt)
    if (area < 50) { cnt.delete(); continue }

    const peri = cv.arcLength(cnt, true)
    const approx = new cv.Mat()
    cv.approxPolyDP(cnt, approx, 0.02 * peri, true)

    if (approx.rows === 4 && area > 2000) {
      // possible fiducial square
      const rect = cv.boundingRect(cnt)
      fiducials.push(rect)
    } else {
      // candidate bubble: use circularity check
      const rect = cv.boundingRect(cnt)
      const w = rect.width, h = rect.height
      const ratio = w / h
      if (ratio > 0.6 && ratio < 1.6 && area > Math.max(20, (cfg.minBubbleArea || 80))) {
        // treat as bubble candidate
        const cx = rect.x + rect.width / 2
        const cy = rect.y + rect.height / 2
        bubbles.push({ x: cx, y: cy, w: rect.width, h: rect.height, area })
      }
    }
    approx.delete(); cnt.delete()
  }

  // Sort fiducials by position
  fiducials.sort((a,b) => a.x - b.x || a.y - b.y)

  // Attempt simple perspective correction if 4 fiducials found
  let warpedInfo: any = null
  if (fiducials.length >= 4) {
    // choose 4 extreme points (tl,tr,br,bl)
    const sortedByY = fiducials.slice().sort((a,b) => a.y - b.y)
    const top2 = sortedByY.slice(0,2).sort((a,b) => a.x - b.x)
    const bot2 = sortedByY.slice(-2).sort((a,b) => a.x - b.x)

    const srcPts = cv.matFromArray(4,1,cv.CV_32FC2,[top2[0].x,top2[0].y, top2[1].x,top2[1].y, bot2[1].x,bot2[1].y, bot2[0].x,bot2[0].y])
    const dstW = src.cols
    const dstH = src.rows
    const dstPts = cv.matFromArray(4,1,cv.CV_32FC2,[0,0, dstW,0, dstW,dstH, 0,dstH])
    const M = cv.getPerspectiveTransform(srcPts, dstPts)
    const warped = new cv.Mat()
    cv.warpPerspective(src, warped, M, new cv.Size(dstW, dstH))

    // create a preview data URL of the warped image for quick UI rendering
    let warpedPreview: string | null = null
    try {
      const previewCanvas = document.createElement('canvas')
      previewCanvas.width = warped.cols
      previewCanvas.height = warped.rows
      cv.imshow(previewCanvas, warped)
      warpedPreview = previewCanvas.toDataURL('image/png')
    } catch (err) {
      warpedPreview = null
    }

    // run threshold/contour on warped to get more stable bubble positions
    const wgray = new cv.Mat()
    cv.cvtColor(warped, wgray, cv.COLOR_RGBA2GRAY)
    const wblur = new cv.Mat()
    cv.GaussianBlur(wgray, wblur, new cv.Size(5,5), 0)
    const wth = new cv.Mat()
    cv.adaptiveThreshold(wblur, wth, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY_INV, 31, 10)

    const wcont = new cv.MatVector()
    const whier = new cv.Mat()
    cv.findContours(wth, wcont, whier, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
    const wbubbles: any[] = []
    for (let i = 0; i < wcont.size(); i++) {
      const cnt = wcont.get(i)
      const area = cv.contourArea(cnt)
      if (area < 50) { cnt.delete(); continue }
      const rect = cv.boundingRect(cnt)
      const ratio = rect.width / rect.height
      if (ratio > 0.6 && ratio < 1.6 && area > (cfg.minBubbleArea || 80)) {
        const cx = rect.x + rect.width/2
        const cy = rect.y + rect.height/2
        wbubbles.push({ x: cx, y: cy, w: rect.width, h: rect.height })
      }
      cnt.delete()
    }

    // estimate filled state for each detected bubble by sampling the warped threshold image
    for (let i = 0; i < wbubbles.length; i++) {
      const b = wbubbles[i]
      const rx = Math.max(0, Math.floor(b.x - b.w/2))
      const ry = Math.max(0, Math.floor(b.y - b.h/2))
      const rw = Math.min(wth.cols - rx, Math.max(1, Math.floor(b.w)))
      const rh = Math.min(wth.rows - ry, Math.max(1, Math.floor(b.h)))
      try {
        const roi = wth.roi(new cv.Rect(rx, ry, rw, rh))
        const nz = cv.countNonZero(roi)
        roi.delete()
        const areaRect = rw * rh
        const ratioFilled = areaRect > 0 ? nz / areaRect : 0
        b.fillRatio = ratioFilled
        b.filled = ratioFilled > (cfg.bubbleFillThreshold || 0.25)
      } catch (err) {
        b.filled = false
        b.fillRatio = 0
      }
    }

    // cluster bubbles into grid by y coordinate
    wbubbles.sort((a,b) => a.y - b.y)
    const rows: any[] = []
    const rowTol = cfg.rowTolerance || 12
    for (const b of wbubbles) {
      let placed = false
      for (const r of rows) {
        if (Math.abs(r.avgY - b.y) < rowTol) {
          r.items.push(b); r.avgY = (r.avgY * (r.items.length-1) + b.y)/r.items.length; placed = true; break
        }
      }
      if (!placed) rows.push({ avgY: b.y, items: [b] })
    }

    // sort each row by x
    const grid: any[] = rows.map(r => r.items.sort((a:any,b:any)=>a.x-b.x))

    // Build question mapping if questionsPerRow provided
    let mapping: any[] | null = null
    if (cfg.questionsPerRow) {
      // flatten grid according to gridOrder
      const flat: any[] = []
      if (cfg.gridOrder === 'row-major') {
        for (const r of grid) flat.push(...r)
      } else {
        // column-major: iterate columns
        const maxCols = Math.max(...grid.map(r=>r.length))
        for (let c = 0; c < maxCols; c++) {
          for (let r = 0; r < grid.length; r++) {
            if (grid[r][c]) flat.push(grid[r][c])
          }
        }
      }
      const qpr = cfg.questionsPerRow as number
      mapping = flat.map((b:any, idx:number) => {
        const qnum = idx + 1
        return { question: qnum, bubble: b, rowIndex: Math.floor((idx) / qpr), colIndex: idx % qpr }
      })
    }

    warpedInfo = { warpedSize: { width: warped.cols, height: warped.rows }, bubbles: wbubbles, grid, mapping, preview: warpedPreview }

    // cleanup warped mats
    M.delete(); warped.delete(); wgray.delete(); wblur.delete(); wth.delete(); wcont.delete(); whier.delete()
    srcPts.delete(); dstPts.delete()
  }

  // final cleanup
  try {
    if (src) src.delete()
    if (gray) gray.delete()
    blur.delete(); thresh.delete(); contours.delete(); hierarchy.delete()
  } catch (e) {
    // ignore cleanup errors
  }

  return { fiducials, bubbles, warpedInfo, width: img.width, height: img.height }
}
