import React, { useState, useEffect } from 'react';
import { API_BASE } from '../App';
import { Users, FileText, CheckCircle2, Calendar, LogOut, UserPlus, Search, RefreshCw, Smartphone, Mail, BadgeAlert } from 'lucide-react';
import HRDetailModal from './HRDetailModal';

function AdminDashboard({ token, user, onLogout }) {
  const [activeTab, setActiveTab] = useState('team'); // 'team' or 'attendance'
  const [consultants, setConsultants] = useState([]);
  const [attendanceFeed, setAttendanceFeed] = useState([]);
  const [metrics, setMetrics] = useState({
    hrCount: 0,
    totalLeads: 0,
    convertedLeads: 0,
    attendanceEvents: 0
  });
  
  // Modals state
  const [selectedHrId, setSelectedHrId] = useState(null);
  const [showNewHRModal, setShowNewHRModal] = useState(false);
  
  // New HR Form state
  const [newHRName, setNewHRName] = useState('');
  const [newHREmail, setNewHREmail] = useState('');
  const [newHRMobile, setNewHRMobile] = useState('');
  const [newHRPassword, setNewHRPassword] = useState('');
  const [newHRRole, setNewHRRole] = useState('hr');
  const [newHRAadhar, setNewHRAadhar] = useState('');
  const [newHRPan, setNewHRPan] = useState('');
  const [newHRError, setNewHRError] = useState('');
  
  // Filters
  const [attendanceFilter, setAttendanceFilter] = useState('all'); // 'all' or 'wfh'
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch HR Consultants
      const resHrs = await fetch(`${API_BASE}/users/hr`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const hrsData = await resHrs.json();
      setConsultants(hrsData);

      // 2. Fetch all leads
      const resLeads = await fetch(`${API_BASE}/leads`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const leadsData = await resLeads.json();

      // 3. Fetch attendance feed
      const resAttendance = await fetch(`${API_BASE}/attendance/feed`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const attData = await resAttendance.json();
      setAttendanceFeed(attData);

      // Calculate Admin metrics
      const totalLeads = leadsData.length;
      const converted = leadsData.filter(l => l.status === 'Converted').length;
      
      // Attendance events today
      const today = new Date().toDateString();
      const todayEvents = attData.filter(log => new Date(log.timestamp).toDateString() === today).length;

      setMetrics({
        hrCount: hrsData.length,
        totalLeads,
        convertedLeads: converted,
        attendanceEvents: todayEvents
      });
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleCreateHR = async (e) => {
    e.preventDefault();
    setNewHRError('');

    try {
      const res = await fetch(`${API_BASE}/users/hr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newHRName,
          email: newHREmail,
          mobile: newHRMobile,
          password: newHRPassword,
          role: newHRRole,
          aadharCard: newHRAadhar,
          panCard: newHRPan
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to create HR consultant.');
      }

      // Reset form
      setNewHRName('');
      setNewHREmail('');
      setNewHRMobile('');
      setNewHRPassword('');
      setNewHRRole('hr');
      setNewHRAadhar('');
      setNewHRPan('');
      setShowNewHRModal(false);
      
      // Refresh
      fetchData();
    } catch (err) {
      setNewHRError(err.message);
    }
  };

  // Helper for badges icons mapping
  const renderBadgeIcon = (badge) => {
    switch (badge.toLowerCase()) {
      case 'newbie':
        return <span title="Newbie" style={{ cursor: 'help' }}>🌱</span>;
      case 'active bee':
        return <span title="Active Bee" style={{ cursor: 'help' }}>🐝</span>;
      case 'superstar':
        return <span title="Superstar" style={{ cursor: 'help' }}>🏆</span>;
      case 'lead magnet':
        return <span title="Lead Magnet" style={{ cursor: 'help' }}>🧲</span>;
      default:
        return <span title={badge} style={{ cursor: 'help' }}>⭐</span>;
    }
  };

  // Filtered attendance
  const filteredAttendance = attendanceFeed.filter(log => {
    if (attendanceFilter === 'wfh') {
      return log.user?.wfhStatus === true || log.details?.toLowerCase().includes('work from home') || log.eventType?.includes('wfh');
    }
    return true;
  });

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <img src="/fic.jpeg" alt="Forge India Connect" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
          <div>
            <div className="logo-text" style={{ fontSize: 20 }}>FORGE INDIA Connect</div>
            <div className="branch-name">Krishnagiri Branch</div>
          </div>
          <span className="role-tag admin">Admin</span>
        </div>
        <div className="header-right">
          <button onClick={fetchData} className="btn-outline" style={{ padding: 6, borderRadius: '50%' }} title="Refresh Data">
            <RefreshCw size={16} />
          </button>
          <button onClick={onLogout} className="btn-logout">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="dashboard-body">
        {/* Top Metric Cards */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-icon-box blue">
              <Users size={24} />
            </div>
            <div className="metric-details">
              <span className="metric-value">{metrics.hrCount}</span>
              <span className="metric-label">HR Consultants</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon-box yellow">
              <FileText size={24} />
            </div>
            <div className="metric-details">
              <span className="metric-value">{metrics.totalLeads}</span>
              <span className="metric-label">Total Leads</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon-box green">
              <CheckCircle2 size={24} />
            </div>
            <div className="metric-details">
              <span className="metric-value">{metrics.convertedLeads}</span>
              <span className="metric-label">Converted</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon-box purple">
              <Calendar size={24} />
            </div>
            <div className="metric-details">
              <span className="metric-value">{metrics.attendanceEvents}</span>
              <span className="metric-label">Attendance Events</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="tabs-nav">
          <button 
            className={`tab-btn ${activeTab === 'team' ? 'active' : ''}`}
            onClick={() => setActiveTab('team')}
          >
            Team
          </button>
          <button 
            className={`tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            Attendance Feed
          </button>
        </div>

        {/* Tab 1: Team List */}
        {activeTab === 'team' && (
          <div className="fade-in">
            <div className="content-header">
              <div>
                <h2>HR Consultants</h2>
                <p>Click a consultant to manage their leads, badges, attendance & reports.</p>
              </div>
              <button onClick={() => setShowNewHRModal(true)} className="btn-primary">
                <UserPlus size={18} />
                <span>New HR Consultant</span>
              </button>
            </div>

            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 40 }}>Loading Team...</p>
            ) : consultants.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 40 }}>No HR consultants registered yet.</p>
            ) : (
              <div className="consultants-grid">
                {consultants.map(hr => {
                  const initials = hr.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                  return (
                    <div 
                      key={hr._id} 
                      className="consultant-card"
                      onClick={() => setSelectedHrId(hr._id)}
                    >
                      {/* Active Status indicator */}
                      <span className="consultant-card-status">
                        <span className={`status-dot ${hr.status || 'inactive'}`}></span>
                        {hr.status || 'inactive'}
                      </span>

                      {/* WFH Badge indicator */}
                      {hr.wfhStatus && (
                        <span className="wfh-indicator">
                          🏠 WFH
                        </span>
                      )}

                      <div className="consultant-avatar">{initials}</div>
                      <div className="consultant-name">{hr.name}</div>
                      <div className="consultant-email">{hr.email}</div>

                      <div className="card-stats-bar">
                        <div className="card-stat-item">
                          <span className="card-stat-val">{hr.leadsCount}</span>
                          <span className="card-stat-label">Leads</span>
                        </div>
                        <div className="card-stat-item won">
                          <span className="card-stat-val">{hr.wonCount}</span>
                          <span className="card-stat-label">Won</span>
                        </div>
                        <div className="card-stat-item">
                          <span className="card-stat-val">{hr.badgesCount}</span>
                          <span className="card-stat-label">Badges</span>
                        </div>
                      </div>

                      <div className="card-badge-icons">
                        {hr.badges && hr.badges.map((b, idx) => (
                          <React.Fragment key={idx}>{renderBadgeIcon(b)}</React.Fragment>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Attendance Feed */}
        {activeTab === 'attendance' && (
          <div className="fade-in">
            <div className="content-header">
              <div>
                <h2>Attendance Feed</h2>
                <p>Real-time login status, breaks, and Work From Home tracking logs.</p>
              </div>
              <div className="toggle-wrapper" style={{ backgroundColor: 'var(--card-bg)', padding: '8px 16px', borderRadius: 20, border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: 13, color: 'var(--text-light)' }}>Filter:</span>
                <select 
                  value={attendanceFilter} 
                  onChange={(e) => setAttendanceFilter(e.target.value)}
                  style={{ border: 'none', fontWeight: 600, fontSize: 13, color: 'var(--text-dark)', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="all">All Logs</option>
                  <option value="wfh">Work From Home (WFH) Only</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 40 }}>Loading Logs...</p>
            ) : filteredAttendance.length === 0 ? (
              <div className="table-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-light)' }}>
                No attendance logs found matching filter.
              </div>
            ) : (
              <div className="table-card">
                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Consultant</th>
                        <th>Type</th>
                        <th>When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAttendance.map(log => {
                        const date = new Date(log.timestamp);
                        const formattedTime = date.toLocaleString(); // Format like '6/4/2026, 10:27:30 AM'
                        
                        return (
                          <tr key={log._id}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{log.user?.name || 'Unknown'}</div>
                            </td>
                            <td>
                              <span className="status-pill" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-dark)', border: 'none', fontWeight: 600 }}>
                                {log.eventType?.replace('_', ' ')}
                              </span>
                            </td>
                            <td style={{ color: 'var(--text-light)', fontSize: 13 }}>{formattedTime}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal: Consultant Details View */}
      {selectedHrId && (
        <HRDetailModal 
          hrId={selectedHrId} 
          token={token} 
          onClose={() => {
            setSelectedHrId(null);
            fetchData(); // refresh when modal closes
          }} 
        />
      )}

      {/* Modal: New HR Consultant Creation */}
      {showNewHRModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Create New Account</h2>
              <button className="modal-close" onClick={() => setShowNewHRModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateHR}>
              <div className="modal-body">
                {newHRError && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FEE2E2',
                    color: '#EF4444',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    marginBottom: 16
                  }}>
                    <BadgeAlert size={16} />
                    <span>{newHRError}</span>
                  </div>
                )}
                
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Priya Ramesh"
                    value={newHRName}
                    onChange={(e) => setNewHRName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="input-field"
                    placeholder="e.g. priya@forgeindia.in"
                    value={newHREmail}
                    onChange={(e) => setNewHREmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="10-digit mobile"
                    value={newHRMobile}
                    onChange={(e) => setNewHRMobile(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Account Password</label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Password for HR login"
                    value={newHRPassword}
                    onChange={(e) => setNewHRPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select 
                    className="input-field"
                    value={newHRRole}
                    onChange={(e) => setNewHRRole(e.target.value)}
                  >
                    <option value="hr">HR Consultant</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Aadhar Card Number</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="12-digit Aadhar"
                    value={newHRAadhar}
                    onChange={(e) => setNewHRAadhar(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">PAN Card Number</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="PAN Number"
                    value={newHRPan}
                    onChange={(e) => setNewHRPan(e.target.value)}
                    required
                  />
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="btn-outline" onClick={() => setShowNewHRModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
