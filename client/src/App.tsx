import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ClientLayout from '@/components/layout/ClientLayout'
import Home from '@/pages/Home'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Courses from '@/pages/Courses'
import CourseDetail from '@/pages/CourseDetail'
import LessonPage from '@/pages/LessonPage'
import Profile from '@/pages/Profile'
import Leaderboard from '@/pages/Leaderboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<ClientLayout />}>
          <Route index element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
          <Route path="/courses/:slug/lessons/:lessonId" element={<LessonPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
