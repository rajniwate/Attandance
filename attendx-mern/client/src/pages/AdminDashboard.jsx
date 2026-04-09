import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  
  const [creatingUser, setCreatingUser] = useState(false);
  const [createMsg, setCreateMsg] = useState('');

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreatingUser(true);
    setCreateMsg('');
    try {
      const formData = new FormData(e.target);
      const data = Object.fromEntries(formData);
      data.role = 'Employee'; // Create Employee role

      await axios.post('http://localhost:5000/api/auth/register', data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCreateMsg('✅ Employee successsfully created!');
      e.target.reset(); // clear the form
    } catch (err) {
      setCreateMsg(`❌ Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setCreatingUser(false);
    }
  };

  useEffect(() => {
    if(!token || user.role !== 'Admin') {
      navigate('/login');
      return;
    }
    fetchReports();
  }, [token, navigate, date]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/attendance/report?date=${date}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReports(res.data);
    } catch(err) {
      console.error(err);
      if (err.response?.status === 403 || err.response?.status === 401) {
          navigate('/login');
      } else {
          alert('Failed to fetch reports');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="dashboard" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="header">
        <div>
          <div className="user-greeting">Admin Dashboard</div>
          <div className="date-text">Welcome, {user.name}</div>
        </div>
        <div>
          <button className="btn btn-danger" style={{padding: '0.5rem 1rem', marginTop: 0}} onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="card">
        <h3 style={{marginBottom: '1rem'}}>Create User Login (Add Employee)</h3>
        <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label className="input-label">Employee ID</label>
            <input name="employeeId" required className="input-field" placeholder="EMP002" />
          </div>
          <div>
            <label className="input-label">Full Name</label>
            <input name="name" required className="input-field" placeholder="John Doe" />
          </div>
          <div>
            <label className="input-label">Email Address</label>
            <input type="email" name="email" required className="input-field" placeholder="john@company.com" />
          </div>
          <div>
            <label className="input-label">Password</label>
            <input type="password" name="password" required className="input-field" placeholder="••••••••" />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" className="btn btn-success" disabled={creatingUser}>
              {creatingUser ? 'Creating...' : 'Create Employee Access Login'}
            </button>
            {createMsg && <p style={{ marginTop: '0.5rem', color: createMsg.includes('success') ? 'var(--success)' : 'var(--danger)', fontSize: '0.85rem' }}>{createMsg}</p>}
          </div>
        </form>
      </div>

      <div className="card">
        <h3 style={{marginBottom: '1rem'}}>Employee Activity</h3>
        <div style={{marginBottom: '1rem'}}>
            <label style={{ marginRight: '10px' }}>Select Date:</label>
            <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                className="input-field"
                style={{ width: 'auto', display: 'inline-block', padding: '0.5rem' }}
            />
        </div>
        
        {loading ? (
            <div>Loading...</div>
        ) : (
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                            <th style={{ padding: '10px' }}>Employee</th>
                            <th style={{ padding: '10px' }}>Email</th>
                            <th style={{ padding: '10px' }}>Check In</th>
                            <th style={{ padding: '10px' }}>Check Out</th>
                            <th style={{ padding: '10px' }}>Hrs</th>
                            <th style={{ padding: '10px' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reports.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No activity found for this date.</td>
                            </tr>
                        ) : reports.map((record) => (
                            <tr key={record._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '10px' }}>{record.employee_id?.name || 'Unknown'}</td>
                                <td style={{ padding: '10px' }}>{record.employee_id?.email || 'N/A'}</td>
                                <td style={{ padding: '10px' }}>
                                    {record.check_in ? new Date(record.check_in).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                                </td>
                                <td style={{ padding: '10px' }}>
                                    {record.check_out ? new Date(record.check_out).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                                </td>
                                <td style={{ padding: '10px' }}>
                                    {record.working_hours > 0 ? record.working_hours : '--'}
                                </td>
                                <td style={{ padding: '10px' }}>
                                    <span className={`status-badge status-${record.status?.toLowerCase() || 'absent'}`}>{record.status}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
}
