import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from './store/authStore.js';

import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import QuizBrowse from './pages/quiz/QuizBrowse.jsx';
import QuizGenerate from './pages/quiz/QuizGenerate.jsx';
import QuizTake from './pages/quiz/QuizTake.jsx';
import QuizResult from './pages/quiz/QuizResult.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import CodingIndex from './pages/coding/CodingIndex.jsx';
import CodingSolve from './pages/coding/CodingSolve.jsx';
import CodingResult from './pages/coding/CodingResult.jsx';
import CodingCreate from './pages/coding/CodingCreate.jsx';
import CodingGenerate from './pages/coding/CodingGenerate.jsx';
import Bookmarks from './pages/coding/Bookmarks.jsx';
import ProblemOfTheDay from './pages/coding/ProblemOfTheDay.jsx';
import StudyPlans from './pages/coding/StudyPlans.jsx';
import StudyPlanDetail from './pages/coding/StudyPlanDetail.jsx';
import AdminPanel from './pages/admin/AdminPanel.jsx';

import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';

export default function App() {
  const { token, fetchMe } = useAuthStore();

  useEffect(() => {
    if (token) fetchMe();
  }, []);

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="quizzes" element={<QuizBrowse />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="coding" element={<CodingIndex />} />
          <Route path="coding/potd" element={<ProblemOfTheDay />} />

          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="quizzes/:id/take" element={<QuizTake />} />
            <Route path="quizzes/result/:id" element={<QuizResult />} />
            <Route path="coding/:id/solve" element={<CodingSolve />} />
            <Route path="coding/result/:id" element={<CodingResult />} />
            <Route path="coding/bookmarks" element={<Bookmarks />} />
            <Route path="coding/study-plans" element={<StudyPlans />} />
            <Route path="coding/study-plans/:id" element={<StudyPlanDetail />} />
          </Route>

          <Route element={<ProtectedRoute roles={['Admin', 'Mentor']} />}>
            <Route path="quizzes/generate" element={<QuizGenerate />} />
            <Route path="coding/create" element={<CodingCreate />} />
            <Route path="coding/generate" element={<CodingGenerate />} />
          </Route>

          <Route element={<ProtectedRoute roles={['Admin']} />}>
            <Route path="admin/*" element={<AdminPanel />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
