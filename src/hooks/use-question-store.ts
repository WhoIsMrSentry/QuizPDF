import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Question = {
    id: string
    content?: any
    imageUrl?: string
    correctAnswer: string
    order: number
    points: number
    layoutWidth: 'single' | 'double'
    isDraft?: boolean // Added draft support
}

interface QuestionStore {
    questions: Question[]
    addQuestion: (q: Omit<Question, 'id' | 'order'>) => void
    removeQuestion: (id: string) => void
    updateQuestion: (id: string, updates: Partial<Question>) => void
    clear: () => void
    syncWithBackend: () => Promise<void>
}

export const useQuestionStore = create<QuestionStore>()(
    persist(
        (set, get) => ({
            questions: [],
            addQuestion: async (q) => {
                const nextOrder = get().questions.length + 1

                // Sync with backend
                try {
                    const res = await fetch('/api/questions', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(q)
                    })
                    const saved = await res.json()

                    set((state) => ({
                        questions: [...state.questions, { ...q, id: saved.id, order: nextOrder, points: q.points || 1.0, layoutWidth: q.layoutWidth || 'single' }],
                    }))
                } catch (err) {
                    console.error("Failed to sync question:", err)
                    // Fallback to local only if needed, but preferably fail fast
                }
            },
            removeQuestion: async (id) => {
                try {
                    await fetch('/api/questions', {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id })
                    })
                    set((state) => ({
                        questions: state.questions.filter((q) => q.id !== id),
                    }))
                } catch (err) {
                    console.error(err)
                }
            },
            updateQuestion: (id, updates) =>
                set((state) => ({
                    questions: state.questions.map((q) =>
                        q.id === id ? { ...q, ...updates } : q
                    ),
                })),
            clear: () => set({ questions: [] }),
            syncWithBackend: async () => {
                try {
                    const res = await fetch('/api/questions')
                    const data = await res.json()
                    if (Array.isArray(data)) {
                        set({
                            questions: data.map((q, i) => ({
                                ...q,
                                order: i + 1,
                                points: q.points || 1.0,
                                layoutWidth: q.layoutWidth || 'single'
                            }))
                        })
                    }
                } catch (err) {
                    console.error(err)
                }
            }
        }),
        {
            name: 'question-storage',
        }
    )
)
