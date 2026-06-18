import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { diaryApi } from '../services/api.js'
import { MOOD_OPTIONS } from '../utils/index.jsx'

export default function DiaryDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [diary, setDiary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDiary()
  }, [id])

  const loadDiary = async () => {
    setLoading(true)
    try {
      const data = await diaryApi.getDiary(id)
      setDiary(data)
    } catch (e) {
      alert('加载日记失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = () => {
    if (!confirm('确定要删除这篇日记吗？')) return
    diaryApi.deleteDiary(id).then(() => {
      alert('删除成功')
      navigate('/')
    }).catch(() => {
      alert('删除失败')
    })
  }

  const getMoodLabel = (moodValue) => {
    const mood = MOOD_OPTIONS.find(m => m.value === moodValue)
    return mood ? `${mood.value} ${mood.label}` : moodValue
  }

  if (loading) {
    return (
      <div className="page">
        <div className="loading">加载中...</div>
      </div>
    )
  }

  if (!diary) {
    return (
      <div className="page">
        <div className="empty-state">日记不存在</div>
      </div>
    )
  }

  return (
    <div className="page diary-detail">
      <header className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>‹</button>
        <h1>日记详情</h1>
        <div className="header-actions">
          <button
            className="btn-action"
            onClick={() => navigate(`/edit/${diary.id}`)}
          >
            编辑
          </button>
          <button
            className="btn-action btn-danger"
            onClick={handleDelete}
          >
            删除
          </button>
        </div>
      </header>

      <div className="detail-content">
        <h2 className="detail-title">{diary.title}</h2>

        <div className="detail-meta">
          <span className="detail-date">📅 {diary.date}</span>
          {diary.mood && (
            <span className="diary-mood">{getMoodLabel(diary.mood)}</span>
          )}
        </div>

        <div className="detail-body">
          {diary.content.split('\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
