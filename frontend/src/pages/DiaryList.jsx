import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { diaryApi } from '../services/api.js'
import { highlightText, MOOD_OPTIONS } from '../utils/index.jsx'

export default function DiaryList() {
  const [diaries, setDiaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const navigate = useNavigate()

  const fetchDiaries = async (kw = '') => {
    setLoading(true)
    try {
      const data = await diaryApi.getDiaries(kw)
      setDiaries(data)
    } catch (e) {
      alert('加载日记失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDiaries(searchKeyword)
  }, [searchKeyword])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchKeyword(keyword)
  }

  const handleClearSearch = () => {
    setKeyword('')
    setSearchKeyword('')
  }

  const getMoodLabel = (moodValue) => {
    const mood = MOOD_OPTIONS.find(m => m.value === moodValue)
    return mood ? `${mood.value} ${mood.label}` : moodValue
  }

  return (
    <div className="page diary-list">
      <header className="page-header">
        <h1>我的日记</h1>
        <button className="btn btn-primary btn-fab" onClick={() => navigate('/create')}>
          <span className="plus-icon">+</span>
        </button>
      </header>

      <form className="search-bar" onSubmit={handleSearch}>
        <div className="search-input-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="搜索日记内容..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          {keyword && (
            <button type="button" className="btn-clear" onClick={handleClearSearch}>×</button>
          )}
        </div>
        <button type="submit" className="btn-search">搜索</button>
      </form>

      {searchKeyword && (
        <div className="search-info">
          搜索 "<strong>{searchKeyword}</strong>" 找到 {diaries.length} 篇日记
        </div>
      )}

      <div className="diary-list-content">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : diaries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📔</div>
            <p>{searchKeyword ? '没有找到匹配的日记' : '还没有日记，点击右下角按钮开始记录'}</p>
          </div>
        ) : (
          <ul className="diary-list-items">
            {diaries.map((diary) => (
              <li
                key={diary.id}
                className="diary-card"
                onClick={() => navigate(`/diary/${diary.id}`)}
              >
                <div className="diary-card-header">
                  <h3 className="diary-card-title">
                    {highlightText(diary.title, searchKeyword)}
                  </h3>
                  {diary.mood && (
                    <span className="diary-mood">{getMoodLabel(diary.mood)}</span>
                  )}
                </div>
                <div className="diary-card-date">{diary.date}</div>
                <p className="diary-card-content">
                  {highlightText(diary.content.length > 100 ? diary.content.slice(0, 100) + '...' : diary.content, searchKeyword)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
