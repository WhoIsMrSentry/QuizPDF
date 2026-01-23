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
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('bold') && "bg-white shadow-md text-indigo-600")}
            >
                <Bold className="w-5 h-5" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('italic') && "bg-white shadow-md text-indigo-600")}
            >
                <Italic className="w-5 h-5" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('underline') && "bg-white shadow-md text-indigo-600")}
            >
                <UnderlineIcon className="w-5 h-5" />
            </button>
            <div className="w-px h-8 bg-slate-200 mx-2" />
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('heading', { level: 1 }) && "bg-white shadow-md text-indigo-600 font-black")}
            >
                <Heading1 className="w-5 h-5" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('heading', { level: 2 }) && "bg-white shadow-md text-indigo-600 font-black")}
            >
                <Heading2 className="w-5 h-5" />
            </button>
            <div className="w-px h-8 bg-slate-200 mx-2" />
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('bulletList') && "bg-white shadow-md text-indigo-600")}
            >
                <List className="w-5 h-5" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={cn("p-2.5 rounded-xl hover:bg-white hover:shadow-sm transition-all", editor.isActive('orderedList') && "bg-white shadow-md text-indigo-600")}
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

export function QuestionEditor() {
    const addQuestion = useQuestionStore((state) => state.addQuestion)
    const [correctAnswer, setCorrectAnswer] = useState('A')
    const [isFormulaModalOpen, setIsFormulaModalOpen] = useState(false)
    const [formula, setFormula] = useState('')

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TextStyle,
            Color,
        ],
        content: '<p>Sorunuzu buraya yazın...</p>',
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none min-h-[300px] p-6',
            },
        },
    })

    const onSave = (isDraft: boolean) => {
        if (!editor) return
        addQuestion({
            content: editor.getJSON(),
            correctAnswer,
            points: 1.0,
            layoutWidth: 'single',
            isDraft,
        })
        editor.commands.setContent('<p>Sorunuzu buraya yazın...</p>')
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
