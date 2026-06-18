import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const diaryApi = {
  getDiaries: (keyword = '') => {
    const params = keyword ? { keyword } : {}
    return api.get('/diaries', { params }).then(res => res.data)
  },

  getDiary: (id) => {
    return api.get(`/diaries/${id}`).then(res => res.data)
  },

  createDiary: (diary) => {
    return api.post('/diaries', diary).then(res => res.data)
  },

  updateDiary: (id, diary) => {
    return api.put(`/diaries/${id}`, diary).then(res => res.data)
  },

  deleteDiary: (id) => {
    return api.delete(`/diaries/${id}`).then(res => res.data)
  },
}
