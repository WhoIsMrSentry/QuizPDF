'use client'

import React, { useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Underline } from '@tiptap/extension-underline'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import {
    Bold,
    Italic,
    Underline as UnderlineIcon,
    List,
    ListOrdered,
    Heading1,
    Heading2,
    Sigma,
    Save,
    Eraser
} from 'lucide-react'
import { useQuestionStore } from '@/hooks/use-question-store'
import { cn } from '@/lib/utils'

const MenuBar = ({ editor, setIsFormulaModalOpen }: { editor: any, setIsFormulaModalOpen: (open: boolean) => void }) => {
    if (!editor) return null

    return (
        <div className="flex flex-wrap items-center gap-1.5 p-4 border-b bg-slate-50/50">
            <button
                type="button"
                aria-label="Kalın"
                title="Kalın (Ctrl/Cmd+B)"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('bold') && "bg-white shadow-md text-indigo-600")}
                disabled={!editor.can().toggleBold()}
            >
                <Bold className="w-5 h-5" aria-hidden />
            </button>
            <button
                type="button"
                aria-label="İtalik"
                title="İtalik (Ctrl/Cmd+I)"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('italic') && "bg-white shadow-md text-indigo-600")}
                disabled={!editor.can().toggleItalic()}
            >
                <Italic className="w-5 h-5" aria-hidden />
            </button>
            <button
                type="button"
                aria-label="Alt çizgi"
                title="Alt çizgi (Ctrl/Cmd+U)"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('underline') && "bg-white shadow-md text-indigo-600")}
                disabled={!editor.can().toggleUnderline()}
            >
                <UnderlineIcon className="w-5 h-5" aria-hidden />
            </button>
            <div className="w-px h-8 bg-slate-200 mx-2" />
            <button
                type="button"
                aria-label="Başlık 1"
                title="Başlık 1 (Ctrl+Alt+1)"
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('heading', { level: 1 }) && "bg-white shadow-md text-indigo-600 font-black")}
                disabled={!editor.can().toggleHeading({ level: 1 })}
            >
                <Heading1 className="w-5 h-5" />
            </button>
            <button
                type="button"
                aria-label="Başlık 2"
                title="Başlık 2 (Ctrl+Alt+2)"
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('heading', { level: 2 }) && "bg-white shadow-md text-indigo-600 font-black")}
                disabled={!editor.can().toggleHeading({ level: 2 })}
            >
                <Heading2 className="w-5 h-5" />
            </button>
            <div className="w-px h-8 bg-slate-200 mx-2" />
            <button
                type="button"
                aria-label="Sırasız liste"
                title="Sırasız liste (Ctrl+Shift+8)"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('bulletList') && "bg-white shadow-md text-indigo-600")}
                disabled={!editor.can().toggleBulletList()}
            >
                <List className="w-5 h-5" />
            </button>
            <button
                type="button"
                aria-label="Sıralı liste"
                title="Sıralı liste (Ctrl+Shift+7)"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('orderedList') && "bg-white shadow-md text-indigo-600")}
                disabled={!editor.can().toggleOrderedList()}
            >
                <ListOrdered className="w-5 h-5" />
            </button>
            <div className="w-px h-8 bg-slate-200 mx-2" />
            <button
                type="button"
                onClick={() => setIsFormulaModalOpen(true)}
                className="p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all flex items-center gap-2 text-sm font-black text-slate-700 bg-white shadow-sm border border-slate-100"
            >
                <Sigma className="w-5 h-5 text-indigo-600" /> FORMÜL EKLE
            </button>
        </div>
    )
}

export function QuestionEditor({ initialContent, initialImageUrl, initialCorrectAnswer, onSave: onSaveProp }: { initialContent?: any, initialImageUrl?: string, initialCorrectAnswer?: string, onSave?: (q: any) => void }) {
    const addQuestion = useQuestionStore((state) => state.addQuestion)
    const [correctAnswer, setCorrectAnswer] = useState(initialCorrectAnswer || 'A')
    const [isFormulaModalOpen, setIsFormulaModalOpen] = useState(false)
    const [formula, setFormula] = useState('')

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TextStyle,
            Color,
        ],
        content: initialContent || '<p>Sorunuzu buraya yazın...</p>',
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none min-h-[300px] p-6',
            },
        },
    })

    // Ensure editor is editable and add keyboard shortcuts for common formatting
    React.useEffect(() => {
        if (!editor) return
        try {
            editor.setEditable(true)
        } catch (e) {
            // ignore if setEditable not available
        }

        const handleKey = (e: KeyboardEvent) => {
            const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
            const ctrl = isMac ? e.metaKey : e.ctrlKey
            // Ctrl/Cmd+B -> bold
            if (ctrl && e.key.toLowerCase() === 'b') {
                e.preventDefault()
                editor.chain().focus().toggleBold().run()
                return
            }
            // Ctrl/Cmd+I -> italic
            if (ctrl && e.key.toLowerCase() === 'i') {
                e.preventDefault()
                editor.chain().focus().toggleItalic().run()
                return
            }
            // Ctrl/Cmd+U -> underline
            if (ctrl && e.key.toLowerCase() === 'u') {
                e.preventDefault()
                editor.chain().focus().toggleUnderline().run()
                return
            }
            // Ctrl+Alt+1 / 2 -> headings
            if (ctrl && (e.altKey || e.shiftKey) && e.key === '1') {
                e.preventDefault()
                editor.chain().focus().toggleHeading({ level: 1 }).run()
                return
            }
            if (ctrl && (e.altKey || e.shiftKey) && e.key === '2') {
                e.preventDefault()
                editor.chain().focus().toggleHeading({ level: 2 }).run()
                return
            }
            // Ctrl+Shift+8 -> bullet list, Ctrl+Shift+7 -> ordered list
            if (ctrl && e.shiftKey && e.key === '8') {
                e.preventDefault()
                editor.chain().focus().toggleBulletList().run()
                return
            }
            if (ctrl && e.shiftKey && e.key === '7') {
                e.preventDefault()
                editor.chain().focus().toggleOrderedList().run()
                return
            }
        }

        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [editor])

    const onSave = (isDraft: boolean) => {
        if (!editor) return
        const payload = {
            content: editor.getJSON(),
            correctAnswer,
            points: 1.0,
            layoutWidth: 'single',
            isDraft,
            imageUrl: initialImageUrl
        }
        if (onSaveProp) {
            onSaveProp(payload)
        } else {
            addQuestion(payload as any)
            editor.commands.setContent('<p>Sorunuzu buraya yazın...</p>')
        }
    }

    const insertFormula = () => {
        if (editor && formula) {
            editor.chain().focus().insertContent(` <span class="math-tex bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-serif italic border border-indigo-200">${formula}</span> `).run()
            setFormula('')
            setIsFormulaModalOpen(false)
        }
    }

    if (!editor) return null

    return (
        <div className="flex flex-col gap-6">
            {/* Formula Modal */}
            {isFormulaModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] w-full max-w-md p-8 shadow-2xl border border-slate-100">
                        <h3 className="text-2xl font-black mb-6 text-slate-900">Formül Ekle</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 italic">LaTeX veya Normal Formül</label>
                                <input
                                    type="text"
                                    value={formula}
                                    onChange={(e) => setFormula(e.target.value)}
                                    placeholder="e.g. x^2 + y = 10"
                                    className="w-full px-5 py-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-serif text-lg"
                                />
                            </div>

                            <div>
                                <div className="text-sm font-bold mb-2">Hızlı Fonksiyonlar</div>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                            {label:'Limit', v:'\\lim_{x \\to a} f(x) = L'},
                                            {label:'Türev', v:'\\frac{d}{dx} f(x) = f\'(x)'},
                                            {label:'Integral', v:'\\int_{a}^{b} f(x) \\,dx'},
                                            {label:'Epsilon', v:'\\varepsilon'},
                                            {label:'Parabol', v:'y = ax^2 + bx + c'},
                                            {label:'Karekök', v:'\\sqrt{x}'}
                                        ].map(fn => (
                                            <button key={fn.label} type="button" onClick={() => setFormula((f) => (f ? f + ' ' + fn.v : fn.v))} className="p-2 rounded-lg border bg-white text-sm">
                                                {fn.label}
                                            </button>
                                        ))}
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setIsFormulaModalOpen(false)}
                                    className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all"
                                >
                                    Vazgeç
                                </button>
                                <button
                                    onClick={insertFormula}
                                    className="flex-1 py-4 font-black bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 hover:scale-105 active:scale-95 transition-all"
                                >
                                    Ekle
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="border rounded-[32px] border-slate-100 overflow-hidden focus-within:ring-4 focus-within:ring-indigo-50 transition-all bg-white shadow-xl shadow-slate-200/40">
                <MenuBar editor={editor} setIsFormulaModalOpen={setIsFormulaModalOpen} />
                <EditorContent editor={editor} />
            </div>

            <div className="flex flex-col lg:flex-row items-center justify-between gap-6 bg-white p-8 rounded-[32px] border border-slate-100 shadow-lg shadow-slate-200/20">
                <div className="flex items-center gap-6">
                    <span className="text-base font-black text-slate-900 uppercase tracking-tight">Doğru Cevap:</span>
                    <div className="flex gap-3">
                        {['A', 'B', 'C', 'D', 'E'].map((letter) => (
                            <button
                                key={letter}
                                aria-label={`Doğru cevap ${letter}`}
                                title={`Doğru cevap ${letter}`}
                                onClick={() => setCorrectAnswer(letter)}
                                className={cn(
                                    "w-12 h-12 rounded-2xl font-black transition-all border-2 flex items-center justify-center text-lg",
                                    correctAnswer === letter
                                        ? "bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-200 scale-110"
                                        : "bg-white border-slate-100 text-slate-400 hover:border-indigo-200 hover:text-indigo-600"
                                )}
                            >
                                {letter}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full lg:w-auto">
                    <button
                        onClick={() => editor.commands.clearContent()}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 text-slate-400 font-bold hover:text-red-600 transition-colors"
                    >
                        <Eraser className="w-5 h-5" /> Temizle
                    </button>
                    <button
                        onClick={() => onSave(true)}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 border-2 border-slate-100 text-slate-600 px-8 py-4 rounded-2xl font-black hover:bg-slate-50 transition-all uppercase text-sm tracking-widest"
                    >
                        Taslağa Kaydet
                    </button>
                    <button
                        onClick={() => onSave(false)}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-3 bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black shadow-2xl shadow-indigo-200 hover:scale-105 active:scale-95 transition-all text-sm tracking-widest uppercase"
                    >
                        <Save className="w-5 h-5" />
                        Yayınla
                    </button>
                </div>
            </div>
        </div>
    )
}
