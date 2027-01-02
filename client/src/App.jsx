import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './context/useAuth'
import { ApplicationsPage } from './pages/ApplicationsPage'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { ChangePasswordPage } from './pages/ChangePasswordPage'
import { JobDetailsPage } from './pages/JobDetailsPage'
import { JobFormPage } from './pages/JobFormPage'
import { ResumePage } from './pages/ResumePage'
import { ResumeViewerPage } from './pages/ResumeViewerPage'
import { WelcomePage } from './pages/WelcomePage'
import './App.css'

function PublicOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="app-loading"><span className="spinner" /> Checking your session</div>
  return user ? <Navigate to="/dashboard" replace /> : children
}

function AppRoutes() {
  return <Routes>
    <Route path="/login" element={<PublicOnly><AuthPage key="login" /></PublicOnly>} />
    <Route path="/register" element={<PublicOnly><AuthPage key="register" register /></PublicOnly>} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/applications/new" element={<JobFormPage />} />
        <Route path="/applications/:id/edit" element={<JobFormPage edit />} />
        <Route path="/applications/:id" element={<JobDetailsPage />} />
        <Route path="/settings/security" element={<ChangePasswordPage />} />
        <Route path="/settings/resume" element={<ResumePage />} />
        <Route path="/settings/resume/view" element={<ResumeViewerPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}
