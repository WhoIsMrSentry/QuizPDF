'use client'

import React, { useCallback, useState } from 'react'
import { Upload, X, Check, FileText } from 'lucide-react'
import { useQuestionStore } from '@/hooks/use-question-store'
import { cn } from '@/lib/utils'

export function ScraperUpload() {
    const [isDragging, setIsDragging] = useState(false)
    const addQuestion = useQuestionStore((state) => state.addQuestion)

    const processFiles = useCallback((files: FileList) => {
        Array.from(files).forEach((file) => {
            // Expected naming: soru_1_a.png or just 1_a.jpg
            const name = file.name.split('.')[0]
            const parts = name.split('_')

            let correctAnswer = ''
            if (parts.length >= 2) {
                // Assume last part is the answer if it's a single letter
                const lastPart = parts[parts.length - 1].toLowerCase()
                if (['a', 'b', 'c', 'd', 'e'].includes(lastPart)) {
                    correctAnswer = lastPart.toUpperCase()
                }
            }

            // In a real app, we'd upload this to a storage provider (S3/Uploadthing)
            // For now, we use a local preview URL
            const imageUrl = URL.createObjectURL(file)

            addQuestion({
                imageUrl,
                correctAnswer,
                points: 1.0,
                layoutWidth: 'single',
            })
        })
    }, [addQuestion])

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        if (e.dataTransfer.files) {
            processFiles(e.dataTransfer.files)
        }
    }

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            processFiles(e.target.files)
        }
    }

    return (
        <div className="space-y-4">
            <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className={cn(
                    "border-2 border-dashed rounded-xl p-12 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer",
                    isDragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50"
                )}
                onClick={() => document.getElementById('file-upload')?.click()}
            >
                <input
                    id="file-upload"
                    type="file"
                    multiple
                    className="hidden"
                    onChange={onChange}
                    accept="image/*,.pdf"
                />
                <div className="bg-primary/10 p-4 rounded-full">
                    <Upload className="w-8 h-8 text-primary" />
                </div>
                <div className="text-center">
                    <p className="font-semibold text-lg">Dosyaları sürükle bırak</p>
                    <p className="text-sm text-muted-foreground">
                        Naming: soru_1_a.png (Soru No _ Doğru Cevap)
                    </p>
                </div>
            </div>
        </div>
    )
}
