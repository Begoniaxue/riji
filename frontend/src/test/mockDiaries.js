const mockDiaries = [
  {
    id: 1,
    title: '我的第一篇日记',
    content: '今天天气很好，阳光明媚，心情也非常不错。学会了一个新技术，感到很开心。',
    date: '2026-06-18',
    mood: '😊',
    created_at: '2026-06-18T02:19:58.667738',
    updated_at: '2026-06-18T02:19:58.667746',
  },
  {
    id: 2,
    title: '学习编程的日子',
    content: '今天学习了React和FastAPI，做了一个日记项目。虽然遇到了一些小问题，但最终都解决了，很有成就感！',
    date: '2026-06-17',
    mood: '🤔',
    created_at: '2026-06-17T02:20:07.761962',
    updated_at: '2026-06-17T02:20:07.761971',
  },
  {
    id: 3,
    title: '周末郊游',
    content: '周末和朋友一起去郊外野餐，风景很美，吃了很多好吃的。下周还想再去一次。',
    date: '2026-06-15',
    mood: '🥰',
    created_at: '2026-06-15T01:10:00.000000',
    updated_at: '2026-06-15T01:10:00.000000',
  },
]

export default mockDiaries

export function getMockDiaryById(id) {
  return mockDiaries.find(d => d.id === Number(id)) || null
}

export function searchDiaries(keyword) {
  if (!keyword) return mockDiaries
  const kw = keyword.toLowerCase()
  return mockDiaries.filter(
    d => d.title.toLowerCase().includes(kw) || d.content.toLowerCase().includes(kw)
  )
}
