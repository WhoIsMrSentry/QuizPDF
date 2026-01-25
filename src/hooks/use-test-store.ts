import { create } from 'zustand'

export type TestSettings = {
    testName: string
    schoolName: string
    teacherName: string
    description: string
    className: string
    branchName: string // Şube
    groupName: string
    spacingMm: number
    showOpticalForm: boolean
    opticalOptions: number // 4 or 5
    columns: number // 1 or 2
    marginMm: number
    testType: string // Deneme, Yaprak Test, etc.
    opticalFormConfig?: {
        includeStudentName?: boolean
        includeStudentNo?: boolean
        bubbleSize?: number
        questionsPerRow?: number
    }
}

interface TestStore {
    settings: TestSettings
    updateSettings: (updates: Partial<TestSettings>) => void
}

export const useTestStore = create<TestStore>((set) => ({
    settings: {
        testName: 'Matematik Deneme Sınavı',
        schoolName: 'Örnek Anadolu Lisesi',
        teacherName: 'Ertuğrul Gazi',
        description: '1. Dönem 1. Yazılı',
        className: '12',
        branchName: 'A',
        groupName: 'A',
        spacingMm: 10,
        showOpticalForm: true,
        opticalOptions: 5,
        opticalFormConfig: {
            includeStudentName: true,
            includeStudentNo: true,
            bubbleSize: 14,
            questionsPerRow: 5,
        },
        columns: 2,
        marginMm: 20,
        testType: 'Deneme Sınavı',
    },
    updateSettings: (updates) =>
        set((state) => ({
            settings: { ...state.settings, ...updates },
        })),
}))
