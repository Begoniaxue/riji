import { vi } from 'vitest'
import mockDiaries, { getMockDiaryById, searchDiaries } from './mockDiaries.js'

const mockGetDiaries = vi.fn((keyword) => {
  return Promise.resolve(searchDiaries(keyword))
})

const mockGetDiary = vi.fn((id) => {
  const diary = getMockDiaryById(id)
  if (!diary) return Promise.reject(new Error('日记不存在'))
  return Promise.resolve(diary)
})

const mockCreateDiary = vi.fn((diary) => {
  const newDiary = {
    ...diary,
    id: Date.now(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  return Promise.resolve(newDiary)
})

const mockUpdateDiary = vi.fn((id, diary) => {
  const existing = getMockDiaryById(id)
  if (!existing) return Promise.reject(new Error('日记不存在'))
  return Promise.resolve({ ...existing, ...diary, updated_at: new Date().toISOString() })
})

const mockDeleteDiary = vi.fn((id) => {
  const existing = getMockDiaryById(id)
  if (!existing) return Promise.reject(new Error('日记不存在'))
  return Promise.resolve({ message: '删除成功' })
})

export const diaryApi = {
  getDiaries: mockGetDiaries,
  getDiary: mockGetDiary,
  createDiary: mockCreateDiary,
  updateDiary: mockUpdateDiary,
  deleteDiary: mockDeleteDiary,
}

vi.mock('../services/api.js', () => ({
  diaryApi,
}))

export { mockGetDiaries, mockGetDiary, mockCreateDiary, mockUpdateDiary, mockDeleteDiary }
