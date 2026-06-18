import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { diaryApi } from '../services/api.js'
import { MOOD_OPTIONS, getTodayStr } from '../utils/index.jsx'

export default function DiaryForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [form, setForm] = useState({
    title: '',
    content: '',
    date: getTodayStr(),
    mood: '',
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isEdit) {
      loadDiary()
    }
  }, [id])

  const loadDiary = async () => {
    setLoading(true)
    try {
      const data = await diaryApi.getDiary(id)
      setForm({
        title: data.title,
        content: data.content,
        date: data.date,
        mood: data.mood || '',
      })
    } catch (e) {
      alert('加载日记失败')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      alert('请输入标题')
      return
    }
    if (!form.content.trim()) {
      alert('请输入内容')
      return
    }
    if (!form.date) {
      alert('请选择日期')
      return
    }

    setSaving(true)
    try {
      const payload = { ...form, mood: form.mood || null }
      if (isEdit) {
        await diaryApi.updateDiary(id, payload)
        alert('更新成功')
      } else {
        await diaryApi.createDiary(payload)
        alert('保存成功')
      }
      navigate(-1)
    } catch (e) {
      alert(isEdit ? '更新失败' : '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="page diary-form">
      <header className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>‹</button>
        <h1>{isEdit ? '编辑日记' : '写日记'}</h1>
        <button
          className="btn btn-primary btn-save"
          onClick={handleSubmit}
          disabled={saving}
        >
          {saving ? '保存中...' : '保存'}
        </button>
      </header>

      <form className="form-content" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">标题</label>
          <input
            type="text"
            className="form-input"
            placeholder="给今天的日记起个标题吧..."
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            maxLength={200}
          />
        </div>

        <div className="form-group">
          <label className="form-label">日期</label>
          <input
            type="date"
            className="form-input"
            value={form.date}
            onChange={(e) => handleChange('date', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">心情</label>
          <div className="mood-options">
            {MOOD_OPTIONS.map((mood) => (
              <button
                key={mood.value}
                type="button"
                className={`mood-option ${form.mood === mood.value ? 'selected' : ''}`}
                onClick={() => handleChange('mood', form.mood === mood.value ? '' : mood.value)}
              >
                <span className="mood-emoji">{mood.value}</span>
                <span className="mood-text">{mood.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">内容</label>
          <textarea
            className="form-textarea"
            placeholder="今天发生了什么？记录下你的心情吧..."
            value={form.content}
            onChange={(e) => handleChange('content', e.target.value)}
            rows={12}
          />
        </div>
      </form>
    </div>
  )
}
