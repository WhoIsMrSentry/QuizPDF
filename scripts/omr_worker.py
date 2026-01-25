#!/usr/bin/env python3
import sys
import json
import cv2
import numpy as np

# Usage: omr_worker.py <image_path>
# Outputs JSON to stdout with detected bubbles/fiducials

def main():
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'missing path'}))
        return
    path = sys.argv[1]
    img = cv2.imread(path)
    if img is None:
        print(json.dumps({'error': 'cannot read image'}))
        return
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5,5), 0)
    th = cv2.adaptiveThreshold(blur, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 31, 10)

    # detect contours
    contours, _ = cv2.findContours(th, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    fiducials = []
    circles = []
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area < 50:
            continue
        peri = cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, 0.02 * peri, True)
        if len(approx) == 4 and area > 2000:
            x,y,wc,hc = cv2.boundingRect(cnt)
            fiducials.append({'x': x, 'y': y, 'w': wc, 'h': hc, 'area': area})
        else:
            x,y,wc,hc = cv2.boundingRect(cnt)
            ratio = float(wc) / float(hc) if hc>0 else 0
            if ratio > 0.6 and ratio < 1.6 and area > 80:
                cx = x + wc/2
                cy = y + hc/2
                # sample fill ratio
                try:
                    roi = th[y:y+hc, x:x+wc]
                    nz = cv2.countNonZero(roi)
                    fillRatio = float(nz) / (wc*hc) if wc*hc>0 else 0
                except Exception:
                    fillRatio = 0
                circles.append({'x': cx, 'y': cy, 'w': wc, 'h': hc, 'area': area, 'fillRatio': fillRatio, 'filled': fillRatio>0.25})

    # if 4 fiducials, attempt perspective warp
    warpedInfo = None
    if len(fiducials) >= 4:
        # pick top2 and bottom2 by y
        fid_sorted = sorted(fiducials, key=lambda f: f['y'])
        top2 = sorted(fid_sorted[:2], key=lambda f: f['x'])
        bot2 = sorted(fid_sorted[-2:], key=lambda f: f['x'])
        src = np.array([[top2[0]['x'], top2[0]['y']],[top2[1]['x'], top2[1]['y']],[bot2[1]['x'], bot2[1]['y']],[bot2[0]['x'], bot2[0]['y']]], dtype='float32')
        dst = np.array([[0,0],[w,0],[w,h],[0,h]], dtype='float32')
        M = cv2.getPerspectiveTransform(src, dst)
        warped = cv2.warpPerspective(img, M, (w,h))
        wgray = cv2.cvtColor(warped, cv2.COLOR_BGR2GRAY)
        wblur = cv2.GaussianBlur(wgray, (5,5), 0)
        wth = cv2.adaptiveThreshold(wblur, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 31, 10)
        wconts, _ = cv2.findContours(wth, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        wbubbles = []
        for cnt in wconts:
            area = cv2.contourArea(cnt)
            if area < 50: continue
            x,y,wc,hc = cv2.boundingRect(cnt)
            ratio = float(wc)/float(hc) if hc>0 else 0
            if ratio>0.6 and ratio<1.6 and area>80:
                cx = x + wc/2
                cy = y + hc/2
                roi = wth[y:y+hc, x:x+wc]
                nz = cv2.countNonZero(roi)
                fillRatio = float(nz)/(wc*hc) if wc*hc>0 else 0
                wbubbles.append({'x': cx, 'y': cy, 'w': wc, 'h': hc, 'area': area, 'fillRatio': fillRatio, 'filled': fillRatio>0.25})
        # cluster into rows
        wbubbles_sorted = sorted(wbubbles, key=lambda b: b['y'])
        rows = []
        rowTol = 12
        for b in wbubbles_sorted:
            placed = False
            for r in rows:
                if abs(r['avgY'] - b['y']) < rowTol:
                    r['items'].append(b)
                    r['avgY'] = (r['avgY']*(len(r['items'])-1) + b['y'])/len(r['items'])
                    placed = True
                    break
            if not placed:
                rows.append({'avgY': b['y'], 'items': [b]})
        grid = [sorted(r['items'], key=lambda x: x['x']) for r in rows]
        warpedInfo = {'warpedSize': {'width': w, 'height': h}, 'bubbles': wbubbles, 'grid': grid}

    out = {'path': path, 'width': w, 'height': h, 'fiducials': fiducials, 'circles': circles, 'warpedInfo': warpedInfo}
    print(json.dumps(out))

if __name__ == '__main__':
    main()
