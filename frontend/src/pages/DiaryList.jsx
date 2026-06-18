import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { diaryApi } from '../services/api.js'
import { highlightText, MOOD_OPTIONS } from '../utils/index.jsx'

const ACTION_WIDTH = 80

export default function DiaryList() {
  const [diaries, setDiaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [openId, setOpenId] = useState(null)
  const touchRef = useRef({ startX: 0, startY: 0, offsetX: 0, activeId: null, isSwiping: false })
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
    setOpenId(null)
  }

  const handleClearSearch = () => {
    setKeyword('')
    setSearchKeyword('')
    setOpenId(null)
  }

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这篇日记吗？')) return
    try {
      await diaryApi.deleteDiary(id)
      setDiaries(prev => prev.filter(d => d.id !== id))
      setOpenId(null)
    } catch (e) {
      alert('删除失败')
    }
  }

  const getMoodLabel = (moodValue) => {
    const mood = MOOD_OPTIONS.find(m => m.value === moodValue)
    return mood ? `${mood.value} ${mood.label}` : moodValue
  }

  const getOffset = (id) => {
    const { activeId, offsetX, isSwiping } = touchRef.current
    if (!isSwiping) {
      return openId === id ? -ACTION_WIDTH * 2 : 0
    }
    if (activeId !== id) return openId === id ? -ACTION_WIDTH * 2 : 0
    const wasOpen = openId === id
    const base = wasOpen ? -ACTION_WIDTH * 2 : 0
    const next = base + offsetX
    if (next > 0) return 0
    if (next < -ACTION_WIDTH * 2) return -ACTION_WIDTH * 2
    return next
  }

  const startSwipe = (clientX, clientY, id) => {
    touchRef.current = {
      startX: clientX,
      startY: clientY,
      offsetX: 0,
      activeId: id,
      isSwiping: false,
    }
  }

  const moveSwipe = (e, clientX, clientY, id) => {
    if (touchRef.current.activeId !== id) return
    const deltaX = clientX - touchRef.current.startX
    const deltaY = clientY - touchRef.current.startY

    if (!touchRef.current.isSwiping) {
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 8) {
        touchRef.current.isSwiping = true
      } else if (Math.abs(deltaY) > 8) {
        touchRef.current.activeId = null
        return
      }
    }

    if (touchRef.current.isSwiping) {
      if (e && e.preventDefault) e.preventDefault()
      touchRef.current.offsetX = deltaX
      setOpenId(prev => prev === id ? prev : prev !== null ? null : prev)
    }
  }

  const endSwipe = (id) => {
    const { isSwiping, offsetX, activeId } = touchRef.current
    if (activeId !== id || !isSwiping) return false

    const wasOpen = openId === id
    const threshold = ACTION_WIDTH / 2

    let shouldOpen
    if (wasOpen) {
      shouldOpen = offsetX > -threshold
    } else {
      shouldOpen = offsetX < -threshold
    }

    setOpenId(shouldOpen ? id : null)
    touchRef.current = { startX: 0, startY: 0, offsetX: 0, activeId: null, isSwiping: false }
    return true
  }

  const onTouchStart = (e, id) => {
    const touch = e.touches[0]
    startSwipe(touch.clientX, touch.clientY, id)
  }

  const onTouchMove = (e, id) => {
    const touch = e.touches[0]
    moveSwipe(e, touch.clientX, touch.clientY, id)
    if (touchRef.current.isSwiping) {
      e.preventDefault()
    }
  }

  const onTouchEnd = (e, id) => {
    endSwipe(id)
  }

  const onMouseDown = (e, id) => {
    e.preventDefault()
    startSwipe(e.clientX, e.clientY, id)
  }

  const onMouseMove = (e, id) => {
    if (touchRef.current.activeId !== id) return
    moveSwipe(e, e.clientX, e.clientY, id)
  }

  const onMouseUp = (e, id) => {
    endSwipe(id)
  }

  const onMouseLeave = (e, id) => {
    endSwipe(id)
  }

  const onClickCard = (id) => {
    const { isSwiping } = touchRef.current
    if (isSwiping) return
    if (openId === id) {
      setOpenId(null)
      return
    }
    if (openId !== null) {
      setOpenId(null)
      return
    }
    navigate(`/diary/${id}`)
  }

  const onTouchStartOutside = () => {
    if (openId !== null) {
      setOpenId(null)
    }
  }

  return (
    <div className="page diary-list" onTouchStartCapture={onTouchStartOutside}>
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
            {diaries.map((diary) => {
              const offset = getOffset(diary.id)
              const transition = touchRef.current.isSwiping && touchRef.current.activeId === diary.id
                ? 'none'
                : 'transform 0.25s ease-out'
              return (
                <li
                  key={diary.id}
                  className="diary-item"
                >
                  <div
                    className="diary-card"
                    style={{ transform: `translateX(${offset}px)`, transition }}
                    onTouchStart={(e) => onTouchStart(e, diary.id)}
                    onTouchMove={(e) => onTouchMove(e, diary.id)}
                    onTouchEnd={(e) => onTouchEnd(e, diary.id)}
                    onMouseDown={(e) => onMouseDown(e, diary.id)}
                    onMouseMove={(e) => onMouseMove(e, diary.id)}
                    onMouseUp={(e) => onMouseUp(e, diary.id)}
                    onMouseLeave={(e) => onMouseLeave(e, diary.id)}
                    onClick={() => onClickCard(diary.id)}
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
                  </div>
                  <div className="diary-actions">
                    <button
                      className="action-btn action-edit"
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(`/edit/${diary.id}`)
                        setOpenId(null)
                      }}
                    >
                      编辑
                    </button>
                    <button
                      className="action-btn action-delete"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(diary.id)
                      }}
                    >
                      删除
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
