export const MOOD_OPTIONS = [
  { value: '😊', label: '开心' },
  { value: '😌', label: '平静' },
  { value: '😢', label: '难过' },
  { value: '😠', label: '生气' },
  { value: '😴', label: '疲惫' },
  { value: '🤔', label: '思考' },
  { value: '🥰', label: '幸福' },
  { value: '😰', label: '焦虑' },
]

export function getTodayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDate(dateStr) {
  return dateStr
}

export function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function highlightText(text, keyword) {
  if (!keyword || !keyword.trim()) return text
  const escaped = escapeRegExp(keyword.trim())
  const regex = new RegExp(`(${escaped})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="highlight">{part}</mark>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}
