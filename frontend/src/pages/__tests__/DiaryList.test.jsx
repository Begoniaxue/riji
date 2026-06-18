import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DiaryList from '../DiaryList.jsx'
import { diaryApi } from '../../services/api.js'
import mockDiaries from '../../test/mockDiaries.js'
import { simulateSwipe, simulateTouchSwipe, getTransformX } from '../../test/testUtils.js'

vi.mock('../../services/api.js', () => ({
  diaryApi: {
    getDiaries: vi.fn(),
    deleteDiary: vi.fn(),
    getDiary: vi.fn(),
    createDiary: vi.fn(),
    updateDiary: vi.fn(),
  },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

function renderDiaryList(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <DiaryList />
    </MemoryRouter>
  )
}

describe('DiaryList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockNavigate.mockClear()
    diaryApi.getDiaries.mockResolvedValue(mockDiaries)
    diaryApi.deleteDiary.mockResolvedValue({ message: '删除成功' })
  })

  describe('渲染相关', () => {
    it('应该显示加载状态', () => {
      diaryApi.getDiaries.mockImplementation(() => new Promise(() => {}))
      renderDiaryList()
      expect(screen.getByText('加载中...')).toBeInTheDocument()
    })

    it('应该渲染日记列表', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(diaryApi.getDiaries).toHaveBeenCalledTimes(1)
      })

      expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      expect(screen.getByText('学习编程的日子')).toBeInTheDocument()
      expect(screen.getByText('周末郊游')).toBeInTheDocument()
    })

    it('应该按日期倒序显示日记', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(diaryApi.getDiaries).toHaveBeenCalledTimes(1)
      })

      const cards = screen.getAllByRole('listitem')
      const dates = cards.map(card => {
        const dateEl = card.querySelector('.diary-card-date')
        return dateEl ? dateEl.textContent : ''
      })

      expect(dates).toEqual(['2026-06-18', '2026-06-17', '2026-06-15'])
    })

    it('空状态：没有日记时显示提示', async () => {
      diaryApi.getDiaries.mockResolvedValue([])
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('还没有日记，点击右下角按钮开始记录')).toBeInTheDocument()
      })
    })

    it('应该显示心情标签', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('😊 开心')).toBeInTheDocument()
      })

      expect(screen.getByText('🤔 思考')).toBeInTheDocument()
      expect(screen.getByText('🥰 幸福')).toBeInTheDocument()
    })
  })

  describe('点击跳转', () => {
    it('点击日记卡片应该跳转到详情页', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })

      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')
      fireEvent.click(cardContent)

      expect(mockNavigate).toHaveBeenCalledWith('/diary/1')
    })

    it('点击右下角添加按钮跳转到创建页', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('我的日记')).toBeInTheDocument()
      })

      const addBtn = screen.getByText('+')
      fireEvent.click(addBtn)

      expect(mockNavigate).toHaveBeenCalledWith('/create')
    })

    it('左滑打开时点击卡片不跳转', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })

      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      mockNavigate.mockClear()
      fireEvent.click(cardContent)

      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('搜索功能', () => {
    it('搜索关键词应该调用API并显示结果', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })

      const searchResults = mockDiaries.filter(d =>
        d.title.includes('编程') || d.content.includes('编程')
      )
      diaryApi.getDiaries.mockResolvedValue(searchResults)

      const searchInput = screen.getByPlaceholderText('搜索日记内容...')
      fireEvent.change(searchInput, { target: { value: '编程' } })

      const searchBtn = screen.getByText('搜索')
      fireEvent.click(searchBtn)

      expect(diaryApi.getDiaries).toHaveBeenLastCalledWith('编程')

      await waitFor(() => {
        const titles = document.querySelectorAll('.diary-card-title')
        const hasTarget = Array.from(titles).some(
          el => el.textContent.includes('学习编程的日子')
        )
        expect(hasTarget).toBe(true)
      })

      const allTitles = document.querySelectorAll('.diary-card-title')
      const hasFirstDiary = Array.from(allTitles).some(
        el => el.textContent.includes('我的第一篇日记')
      )
      expect(hasFirstDiary).toBe(false)
    })

    it('搜索结果高亮关键词', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })

      const searchResults = mockDiaries.filter(d =>
        d.title.includes('React') || d.content.includes('React')
      )
      diaryApi.getDiaries.mockResolvedValue(searchResults)

      const searchInput = screen.getByPlaceholderText('搜索日记内容...')
      fireEvent.change(searchInput, { target: { value: 'React' } })

      const searchBtn = screen.getByText('搜索')
      fireEvent.click(searchBtn)

      await waitFor(() => {
        const highlights = document.querySelectorAll('.highlight')
        expect(highlights.length).toBeGreaterThan(0)
      })
    })

    it('清空搜索应该清除输入框内容', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText('搜索日记内容...')
      fireEvent.change(searchInput, { target: { value: '测试' } })

      expect(searchInput.value).toBe('测试')

      const clearBtn = screen.getByText('×')
      fireEvent.click(clearBtn)

      expect(searchInput.value).toBe('')
    })

    it('无搜索结果时显示空状态', async () => {
      renderDiaryList()

      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })

      diaryApi.getDiaries.mockResolvedValue([])

      const searchInput = screen.getByPlaceholderText('搜索日记内容...')
      fireEvent.change(searchInput, { target: { value: '不存在的关键词' } })

      const searchBtn = screen.getByText('搜索')
      fireEvent.click(searchBtn)

      await waitFor(() => {
        expect(screen.getByText('没有找到匹配的日记')).toBeInTheDocument()
      })
    })
  })

  describe('左滑交互 - 鼠标拖拽', () => {
    beforeEach(async () => {
      renderDiaryList()
      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })
    })

    it('左滑超过阈值应该露出编辑和删除按钮', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      const offset = getTransformX(cardContent)
      expect(offset).toBeLessThan(-80)
    })

    it('左滑不足阈值应该弹回原位', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 180, steps: 5 })

      const offset = getTransformX(cardContent)
      expect(offset).toBe(0)
    })

    it('右滑已打开的卡片应该关闭', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })
      expect(getTransformX(cardContent)).toBeLessThan(0)

      simulateSwipe(cardContent, { startX: 0, endX: 100, steps: 10 })
      expect(getTransformX(cardContent)).toBe(0)
    })

    it('同一时间只能打开一个卡片', () => {
      const cards = screen.getAllByRole('listitem')
      const card0 = cards[0].querySelector('.diary-card')
      const card1 = cards[1].querySelector('.diary-card')

      simulateSwipe(card0, { startX: 200, endX: 0, steps: 10 })
      expect(getTransformX(card0)).toBeLessThan(0)

      simulateSwipe(card1, { startX: 200, endX: 0, steps: 10 })
      expect(getTransformX(card0)).toBe(0)
      expect(getTransformX(card1)).toBeLessThan(0)
    })

    it('垂直滑动不应该触发左滑', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, startY: 50, endX: 200, endY: 200, steps: 10 })

      const offset = getTransformX(cardContent)
      expect(offset).toBe(0)
    })
  })

  describe('左滑交互 - 触摸手势', () => {
    beforeEach(async () => {
      renderDiaryList()
      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })
    })

    it('触摸左滑超过阈值应该露出操作按钮', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateTouchSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      const offset = getTransformX(cardContent)
      expect(offset).toBeLessThan(-80)
    })

    it('触摸左滑不足阈值应该弹回', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateTouchSwipe(cardContent, { startX: 200, endX: 170, steps: 5 })

      const offset = getTransformX(cardContent)
      expect(offset).toBe(0)
    })
  })

  describe('编辑和删除按钮', () => {
    beforeEach(async () => {
      renderDiaryList()
      await waitFor(() => {
        expect(screen.getByText('我的第一篇日记')).toBeInTheDocument()
      })
    })

    it('左滑后显示编辑按钮', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      const editBtn = firstCard.querySelector('.action-edit')
      expect(editBtn).toBeInTheDocument()
      expect(editBtn.textContent).toBe('编辑')
    })

    it('左滑后显示删除按钮', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      const deleteBtn = firstCard.querySelector('.action-delete')
      expect(deleteBtn).toBeInTheDocument()
      expect(deleteBtn.textContent).toBe('删除')
    })

    it('点击编辑按钮跳转到编辑页', () => {
      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      const editBtn = firstCard.querySelector('.action-edit')
      fireEvent.click(editBtn)

      expect(mockNavigate).toHaveBeenCalledWith('/edit/1')
    })

    it('点击删除按钮调用删除API', async () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true)

      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      const deleteBtn = firstCard.querySelector('.action-delete')
      fireEvent.click(deleteBtn)

      expect(window.confirm).toHaveBeenCalledWith('确定要删除这篇日记吗？')
      expect(diaryApi.deleteDiary).toHaveBeenCalledWith(1)

      await waitFor(() => {
        expect(screen.queryByText('我的第一篇日记')).not.toBeInTheDocument()
      })
    })

    it('取消删除不调用API', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(false)

      const firstCard = screen.getAllByRole('listitem')[0]
      const cardContent = firstCard.querySelector('.diary-card')

      simulateSwipe(cardContent, { startX: 200, endX: 0, steps: 10 })

      const deleteBtn = firstCard.querySelector('.action-delete')
      fireEvent.click(deleteBtn)

      expect(window.confirm).toHaveBeenCalled()
      expect(diaryApi.deleteDiary).not.toHaveBeenCalled()
    })
  })

  describe('UI元素', () => {
    it('应该显示页面标题', async () => {
      renderDiaryList()
      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1, name: '我的日记' })).toBeInTheDocument()
      })
    })

    it('应该显示搜索输入框', async () => {
      renderDiaryList()
      await waitFor(() => {
        expect(screen.getByPlaceholderText('搜索日记内容...')).toBeInTheDocument()
      })
    })

    it('应该显示搜索按钮', async () => {
      renderDiaryList()
      await waitFor(() => {
        expect(screen.getByRole('button', { name: '搜索' })).toBeInTheDocument()
      })
    })

    it('应该显示添加按钮', async () => {
      renderDiaryList()
      await waitFor(() => {
        expect(screen.getByText('+')).toBeInTheDocument()
      })
    })
  })
})
