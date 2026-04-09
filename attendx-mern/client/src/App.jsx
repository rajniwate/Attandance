import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ChangePassword from './pages/ChangePassword';
import './index.css';

function App() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  return (
    <BrowserRouter>
      <div className="mobile-container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route 
            path="/dashboard" 
            element={token ? (user?.isFirstLogin ? <Navigate to="/change-password" /> : <Dashboard />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin" 
            element={token && user?.role === 'Admin' ? (user?.isFirstLogin ? <Navigate to="/change-password" /> : <AdminDashboard />) : <Navigate to="/login" />} 
          />
          <Route path="*" element={<Navigate to={token ? (user?.isFirstLogin ? "/change-password" : (user?.role === 'Admin' ? "/admin" : "/dashboard")) : "/login"} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
