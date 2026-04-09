import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function ChangePassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/auth/change-password', { newPassword }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Update local storage so we don't return here
      const updatedUser = { ...user, isFirstLogin: false };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Navigate to correct dashboard based on role
      if (updatedUser.role === 'Admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password');
    }
  };

  return (
    <div className="auth-wrapper">
      <h1 className="auth-title">Welcome, {user.name}!</h1>
      <p className="auth-subtitle">For security reasons, please change your temporary password.</p>
      
      <form onSubmit={handleChangePassword}>
        <div className="input-group">
          <label className="input-label">New Password</label>
          <input 
            type="password" 
            className="input-field" 
            placeholder="Enter new password" 
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            required
            minLength="6"
          />
        </div>
        <div className="input-group">
          <label className="input-label">Confirm New Password</label>
          <input 
            type="password" 
            className="input-field" 
            placeholder="Confirm new password" 
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            minLength="6"
          />
        </div>

        {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>{error}</p>}

        <button type="submit" className="btn btn-success">Update Password</button>
      </form>
    </div>
  );
}
