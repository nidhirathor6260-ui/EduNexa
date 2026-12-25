import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/routes/ProtectedRoute.jsx';
import RoleRoute from './components/routes/RoleRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<RoleRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<DashboardPage />} />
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
