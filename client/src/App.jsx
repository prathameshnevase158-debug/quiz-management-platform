import { BrowserRouter, Routes, Route } from "react-router-dom";

// =====================================================
// AUTH
// =====================================================

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ResetPassword from "./pages/auth/ResetPassword";

// =====================================================
// ADMIN PAGES
// =====================================================

import Dashboard from "./pages/admin/Dashboard";
import AdminAttempts from "./pages/admin/Attempts";
import Categories from "./pages/admin/Categories";
import UsersPage from "./pages/admin/Users";
import Quizzes from "./pages/admin/Quizzes";
import Questions from "./pages/admin/Questions";
import QuizDetails from "./pages/admin/QuizDetails";
import Leaderboard from "./pages/admin/Leaderboard";
import Analytics from "./pages/admin/Analytics";
import Settings from "./pages/admin/Settings";

// =====================================================
// STUDENT PAGES
// =====================================================

import StudentDashboard from "./pages/student/StudentDashboard";
import QuizAttempt from "./pages/student/QuizAttempt";
import AttemptHistory from "./pages/student/AttemptHistory";
import AttemptResult from "./pages/student/AttemptResult";
import StudentQuizDetails from "./pages/student/QuizDetails";
import StudentLeaderboard from "./pages/student/Leaderboard";

// =====================================================
// LAYOUT
// =====================================================

import AdminLayout from "./layouts/AdminLayout";

// =====================================================
// ROUTE PROTECTION
// =====================================================

import ProtectedRoute from "./routes/ProtectedRoute";


function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* ================================================= */}
        {/* LOGIN */}
        {/* ================================================= */}

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />


        {/* ================================================= */}
        {/* STUDENT DASHBOARD */}
        {/* ================================================= */}

        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={["STUDENT"]}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />


        {/* ================================================= */}
        <Route path="/student/quiz-details/:id" element={<ProtectedRoute allowedRoles={["STUDENT"]}><StudentQuizDetails /></ProtectedRoute>} />
        <Route path="/student/leaderboard" element={<ProtectedRoute allowedRoles={["STUDENT"]}><StudentLeaderboard /></ProtectedRoute>} />
        <Route path="/student/history" element={<ProtectedRoute allowedRoles={["STUDENT"]}><AttemptHistory /></ProtectedRoute>} />
        <Route path="/student/results/:id" element={<ProtectedRoute allowedRoles={["STUDENT"]}><AttemptResult /></ProtectedRoute>} />

        {/* STUDENT QUIZ ATTEMPT */}
        {/* ================================================= */}

        <Route
          path="/student/quiz/:id"
          element={
            <ProtectedRoute allowedRoles={["STUDENT"]}>
              <QuizAttempt />
            </ProtectedRoute>
          }
        />


        {/* ================================================= */}
        {/* ADMIN DASHBOARD */}
        {/* ================================================= */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >

          {/* Dashboard */}

          <Route
            index
            element={<Dashboard />}
          />


          {/* Users */}

          <Route
            path="users"
            element={<UsersPage />}
          />


          {/* Categories */}

          <Route
            path="categories"
            element={<Categories />}
          />


          {/* Quizzes */}

          <Route
            path="quizzes"
            element={<Quizzes />}
          />


          {/* Quiz Details */}

          <Route
            path="quizzes/:id"
            element={<QuizDetails />}
          />


          {/* Questions */}

          <Route
            path="questions"
            element={<Questions />}
          />

          <Route
            path="attempts"
            element={<AdminAttempts />}
          />


          {/* Leaderboard */}

          <Route
            path="leaderboard"
            element={<Leaderboard />}
          />


          {/* Analytics */}

          <Route
            path="analytics"
            element={<Analytics />}
          />


          {/* Settings */}

          <Route
            path="settings"
            element={<Settings />}
          />

        </Route>


        {/* ================================================= */}
        {/* FALLBACK */}
        {/* ================================================= */}

        <Route
          path="*"
          element={<Login />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;