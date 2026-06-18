import { Routes, Route } from 'react-router-dom'
import DiaryList from './pages/DiaryList.jsx'
import DiaryDetail from './pages/DiaryDetail.jsx'
import DiaryForm from './pages/DiaryForm.jsx'

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<DiaryList />} />
        <Route path="/diary/:id" element={<DiaryDetail />} />
        <Route path="/create" element={<DiaryForm />} />
        <Route path="/edit/:id" element={<DiaryForm />} />
      </Routes>
    </div>
  )
}

export default App
