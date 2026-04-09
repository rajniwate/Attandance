import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Dashboard() {
  const [attendance, setAttendance] = useState(null);
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if(!token) return navigate('/login');
    fetchToday();
  }, [token, navigate]);

  const fetchToday = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/attendance/today', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAttendance(res.data);
    } catch(err) {
      console.error(err);
    }
  };

  const handleAction = async (type) => {
    try {
      await axios.post(`http://localhost:5000/api/attendance/${type}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchToday();
    } catch(err) {
      alert(err.response?.data?.error || `Failed to ${type}`);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if(!attendance) return <div className="dashboard" style={{justifyContent: 'center', alignItems: 'center'}}>Loading...</div>;

  return (
    <div className="dashboard">
      <div className="header">
        <div>
          <div className="user-greeting">Hi, {user.name}</div>
          <div className="date-text">{new Date().toDateString()}</div>
        </div>
        <div>
          <button className="btn btn-danger" style={{padding: '0.5rem 1rem', marginTop: 0}} onClick={logout}>Exit</button>
        </div>
      </div>

      <div className="card">
        <h3 style={{marginBottom: '1rem'}}>{time}</h3>
        <div>
          Status: <span className={`status-badge status-${attendance.status?.toLowerCase() || 'absent'}`}>{attendance.status || 'Absent'}</span>
        </div>

        <div className="time-grid">
          <div className="time-box">
            <div className="time-label">Check In</div>
            <div className="time-value">
              {attendance.check_in ? new Date(attendance.check_in).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
            </div>
          </div>
          <div className="time-box">
            <div className="time-label">Check Out</div>
            <div className="time-value">
              {attendance.check_out ? new Date(attendance.check_out).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
            </div>
          </div>
        </div>
        
        {attendance.working_hours > 0 && (
          <div style={{marginTop: '1.5rem', textAlign: 'center'}}>
            Total Hours: <strong>{attendance.working_hours} hrs</strong>
          </div>
        )}
      </div>

      <div className="action-area">
        {!attendance.check_in ? (
          <button className="btn btn-success" onClick={() => handleAction('check-in')}>✅ Check In</button>
        ) : !attendance.check_out ? (
          <button className="btn btn-danger" onClick={() => handleAction('check-out')}>❌ Check Out</button>
        ) : (
          <button className="btn" disabled style={{opacity: 0.5}}>Shift Completed</button>
        )}
      </div>
    </div>
  );
}
