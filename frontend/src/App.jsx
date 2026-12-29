import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/routes/ProtectedRoute.jsx';
import RoleRoute from './components/routes/RoleRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import StudentsPage from './pages/StudentsPage.jsx';
import StudentDetailsPage from './pages/StudentDetailsPage.jsx';
import TeachersPage from './pages/TeachersPage.jsx';
import TeacherDetailsPage from './pages/TeacherDetailsPage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import CourseDetailsPage from './pages/CourseDetailsPage.jsx';
import AttendancePage from './pages/AttendancePage.jsx';
import AssignmentsPage from './pages/AssignmentsPage.jsx';
import ExamsPage from './pages/ExamsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import NoticesPage from './pages/NoticesPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:id" element={<CourseDetailsPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/assignments" element={<AssignmentsPage />} />
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/notices" element={<NoticesPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          <Route element={<RoleRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<DashboardPage />} />
            <Route path="/admin/students" element={<StudentsPage />} />
            <Route path="/admin/students/:id" element={<StudentDetailsPage />} />
            <Route path="/admin/teachers" element={<TeachersPage />} />
            <Route path="/admin/teachers/:id" element={<TeacherDetailsPage />} />
            <Route path="/admin/analytics" element={<AnalyticsPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['Teacher']} />}>
            <Route path="/teacher" element={<DashboardPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['Student']} />}>
            <Route path="/student" element={<DashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
