import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from '@/components/auth/ProtectedRoute'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { isSupabaseConfigured } from '@/lib/supabase'
import BoardPage from '@/pages/BoardPage'
import BoardsPage from '@/pages/BoardsPage'
import DashboardPage from '@/pages/DashboardPage'
import LoginPage from '@/pages/LoginPage'
import NotFoundPage from '@/pages/NotFoundPage'
import RecentPage from '@/pages/RecentPage'
import SetupPage from '@/pages/SetupPage'
import SignupPage from '@/pages/SignupPage'

export default function App() {
  if (!isSupabaseConfigured) {
    return <SetupPage />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestRoute>
              <SignupPage />
            </GuestRoute>
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="boards" element={<BoardsPage />} />
            <Route path="recent" element={<RecentPage />} />
          </Route>
          <Route path="/boards/:boardId" element={<BoardPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
