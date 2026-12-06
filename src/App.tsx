import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import Dashboard from './pages/Dashboard'
import UploadPage from './pages/UploadPage'
import SummarizerPage from './pages/SummarizerPage'
import ExplainerPage from './pages/ExplainerPage'
import QuizGenerator from './pages/QuizGenerator'
import QuizInterface from './pages/QuizInterface'
import QuizResult from './pages/QuizResult'
import SettingsPage from './pages/SettingsPage'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './components/DashboardLayout'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="upload" element={<UploadPage />} />
          <Route path="summarizer" element={<SummarizerPage />} />
          <Route path="explainer" element={<ExplainerPage />} />
          <Route path="quiz" element={<QuizGenerator />} />
          <Route path="quiz/take" element={<QuizInterface />} />
          <Route path="quiz/results" element={<QuizResult />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}