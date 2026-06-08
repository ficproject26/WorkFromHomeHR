import React, { useState, useEffect } from 'react';
import { API_BASE } from '../App';
import { Smartphone, Mail, X, Plus, Trash2, Award, Download, KeyRound, AlertTriangle } from 'lucide-react';
import LeadModal from './LeadModal';

function HRDetailModal({ hrId, token, onClose }) {
  const [activeTab, setActiveTab] = useState('overview'); // overview, leads, convert, badges, attendance, report, account
  const [loading, setLoading] = useState(true);
  const [hrData, setHrData] = useState(null);
  
  // Leads Tab states
  const [bulkLeadsText, setBulkLeadsText] = useState('');
  const [allocateError, setAllocateError] = useState('');
  const [allocateSuccess, setAllocateSuccess] = useState('');
  const [selectedLead, setSelectedLead] = useState(null);

  // Convert Tab states
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [joinedRole, setJoinedRole] = useState('');
  const [joinedCompany, setJoinedCompany] = useState('');
  const [convertError, setConvertError] = useState('');
  const [convertSuccess, setConvertSuccess] = useState('');

  // Account Tab states
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const fetchHRDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users/hr/${hrId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setHrData(data);
        
        // Select first available lead for dropdown in Convert tab
        const unconverted = data.leads.filter(l => l.status !== 'Converted');
        if (unconverted.length > 0) {
          setSelectedLeadId(unconverted[0]._id);
        } else {
          setSelectedLeadId('');
        }
      }
    } catch (err) {
      console.error('Error fetching HR details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHRDetails();
  }, [hrId, token]);

  const handleAllocateLeads = async (e) => {
    e.preventDefault();
    setAllocateError('');
    setAllocateSuccess('');

    try {
      const res = await fetch(`${API_BASE}/leads/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          text: bulkLeadsText,
          assignedTo: hrId
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to allocate leads.');
      }

      setBulkLeadsText('');
      setAllocateSuccess(`Successfully allocated ${data.length} leads!`);
      fetchHRDetails();
    } catch (err) {
      setAllocateError(err.message);
    }
  };

  const handleSaveConversion = async (e) => {
    e.preventDefault();
    setConvertError('');
    setConvertSuccess('');

    if (!selectedLeadId) {
      setConvertError('Please select a lead to convert.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/leads/${selectedLeadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'Converted',
          joinedRole,
          joinedCompany,
          notes: `Joined as ${joinedRole} at ${joinedCompany}`
        })
      });

      if (!res.ok) {
        throw new Error('Failed to save conversion.');
      }

      setJoinedRole('');
      setJoinedCompany('');
      setConvertSuccess('Lead marked as converted successfully!');
      fetchHRDetails();
    } catch (err) {
      setConvertError(err.message);
    }
  };

  const handleToggleBadge = async (badgeName) => {
    const hasBadge = hrData.hr.badges?.includes(badgeName);
    const endpoint = `${API_BASE}/users/hr/${hrId}/badges`;
    const method = hasBadge ? 'DELETE' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ badgeName })
      });
      if (res.ok) {
        fetchHRDetails();
      }
    } catch (err) {
      console.error('Error toggling badge:', err);
    }
  };

  const handleDownloadReport = () => {
    const { hr, metrics, leads, attendance } = hrData;
    const reportText = `Forge India Krishnagiri Branch - HR Report
Consultant: ${hr.name} (${hr.email})
Mobile: ${hr.mobile}
Report Generated: ${new Date().toLocaleString()}
--------------------------------------------
TOTAL LEADS: ${metrics.totalLeads}
CONVERTED: ${metrics.converted}
FOLLOW-UP: ${metrics.followUp}
EXEMPTION: ${metrics.exemption}
NOT INTERESTED: ${metrics.notInterested}
NEW: ${leads.filter(l => l.status === 'New').length}
LOGINS: ${metrics.loginsCount}
CONVERSION RATE: ${metrics.conversionRate}%
--------------------------------------------
INCENTIVE BADGES AWARDED: ${hr.badges?.join(', ') || 'None'}
`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${hr.name.replace(/\s+/g, '_')}_Report.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    try {
      const res = await fetch(`${API_BASE}/users/hr/${hrId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ password: newPassword })
      });

      if (!res.ok) {
        throw new Error('Failed to reset password.');
      }

      setNewPassword('');
      setPasswordSuccess('Password reset successfully!');
    } catch (err) {
      setPasswordError(err.message);
    }
  };

  const handleDeleteConsultant = async () => {
    if (!window.confirm(`Permanently delete consultant ${hrData?.hr.name} along with their leads & attendance logs? This action is irreversible.`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/users/hr/${hrId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        onClose();
      }
    } catch (err) {
      console.error('Error deleting consultant:', err);
    }
  };

  if (loading && !hrData) {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--text-light)' }}>Loading profile details...</p>
        </div>
      </div>
    );
  }

  const { hr, metrics, leads, attendance } = hrData;
  const initials = hr.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  // Available badges from screenshot
  const badgeConfigList = [
    { name: 'Employee of the Week', icon: '🌟', colorClass: 'badge-pill-week' },
    { name: 'Employee of the Month', icon: '🏆', colorClass: 'badge-pill-month' },
    { name: 'Best Caller', icon: '📞', colorClass: 'badge-pill-caller' },
    { name: 'Best Consultant', icon: '💼', colorClass: 'badge-pill-consultant' },
    { name: 'Fast Lead Closer', icon: '⚡', colorClass: 'badge-pill-closer' },
    { name: 'Professional Attitude', icon: '🎯', colorClass: 'badge-pill-attitude' },
    { name: 'Active Bee', icon: '🐝', colorClass: 'activebee' },
    { name: 'Newbie', icon: '🌱', colorClass: 'newbie' }
  ];

  const unconvertedLeads = leads.filter(l => l.status !== 'Converted');
  const newLeadsCount = leads.filter(l => l.status === 'New').length;

  return (
    <div className="modal-overlay">
      <div className="modal-content large">
        {/* Banner */}
        <div className="detail-modal-banner">
          <div className="banner-left">
            <div className="banner-avatar">{initials}</div>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                {hr.name}
                <SparklesIcon />
              </h1>
              <div style={{ display: 'flex', gap: 16, marginTop: 4, opacity: 0.9, fontSize: 13 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail size={14} /> {hr.email}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Smartphone size={14} /> {hr.mobile}</span>
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
                {hr.badges?.map((badge, idx) => (
                  <span key={idx} className={`badge-pill ${badge.toLowerCase() === 'newbie' ? 'newbie' : 'activebee'}`}>
                    {badge === 'Newbie' ? '🌱' : '🐝'} {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button className="banner-right-close" onClick={onClose}><X size={24} /></button>
        </div>

        {/* Tab Buttons */}
        <div className="detail-modal-tabs">
          <button className={`detail-tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={`detail-tab-btn ${activeTab === 'leads' ? 'active' : ''}`} onClick={() => setActiveTab('leads')}>Leads</button>
          <button className={`detail-tab-btn ${activeTab === 'follow-up' ? 'active' : ''}`} onClick={() => setActiveTab('follow-up')}>Follow Up</button>
          <button className={`detail-tab-btn ${activeTab === 'convert' ? 'active' : ''}`} onClick={() => setActiveTab('convert')}>Convert</button>
          <button className={`detail-tab-btn ${activeTab === 'badges' ? 'active' : ''}`} onClick={() => setActiveTab('badges')}>Badges</button>
          <button className={`detail-tab-btn ${activeTab === 'attendance' ? 'active' : ''}`} onClick={() => setActiveTab('attendance')}>Attendance</button>
          <button className={`detail-tab-btn ${activeTab === 'report' ? 'active' : ''}`} onClick={() => setActiveTab('report')}>Report</button>
          <button className={`detail-tab-btn ${activeTab === 'account' ? 'active' : ''}`} onClick={() => setActiveTab('account')}>Account</button>
        </div>

        {/* Modal View Content */}
        <div className="detail-modal-body">
          <div className="detail-modal-view">

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="mini-cards-grid fade-in">
                <div className="mini-card">
                  <span className="mini-card-label">Total Leads</span>
                  <span className="mini-card-val">{metrics.totalLeads}</span>
                </div>
                <div className="mini-card gradient">
                  <span className="mini-card-label">Converted</span>
                  <span className="mini-card-val">{metrics.converted}</span>
                </div>
                <div className="mini-card">
                  <span className="mini-card-label">Follow-Up</span>
                  <span className="mini-card-val">{metrics.followUp}</span>
                </div>
                <div className="mini-card">
                  <span className="mini-card-label">Exemption</span>
                  <span className="mini-card-val">{metrics.exemption}</span>
                </div>
                <div className="mini-card">
                  <span className="mini-card-label">Not Interested</span>
                  <span className="mini-card-val">{metrics.notInterested}</span>
                </div>
                <div className="mini-card">
                  <span className="mini-card-label">Badges</span>
                  <span className="mini-card-val">{metrics.badgesCount}</span>
                </div>
                <div className="mini-card">
                  <span className="mini-card-label">Logins</span>
                  <span className="mini-card-val">{metrics.loginsCount}</span>
                </div>
                <div className="mini-card gradient">
                  <span className="mini-card-label">Conversion %</span>
                  <span className="mini-card-val">{metrics.conversionRate}%</span>
                </div>
              </div>
            )}

            {/* LEADS TAB (Image 1) */}
            {activeTab === 'leads' && (
              <div className="fade-in">
                <form onSubmit={handleAllocateLeads} className="form-card" style={{ marginBottom: 24 }}>
                  <h3 className="form-title" style={{ fontSize: 16 }}>Upload Leads (Name, Mobile per line)</h3>
                  {allocateError && <div style={{ color: '#EF4444', fontSize: 13, marginBottom: 12 }}>{allocateError}</div>}
                  {allocateSuccess && <div style={{ color: 'var(--status-converted)', fontSize: 13, marginBottom: 12 }}>{allocateSuccess}</div>}
                  
                  <div className="form-group">
                    <textarea 
                      className="input-field" 
                      rows={4}
                      placeholder={`Name 1, 9000000010\nName 2, 9000000011`}
                      value={bulkLeadsText}
                      onChange={(e) => setBulkLeadsText(e.target.value)}
                      required
                      style={{ resize: 'vertical', fontFamily: 'monospace' }}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn-primary">
                    <Plus size={16} /> Allocate
                  </button>
                </form>

                <div className="content-header" style={{ marginBottom: 12 }}>
                  <h3 style={{ fontSize: 15 }}>Assigned Leads</h3>
                </div>

                {leads.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 20 }}>No leads assigned.</p>
                ) : (
                  <div className="table-card">
                    <div className="table-wrapper">
                      <table className="custom-table" style={{ fontSize: 13 }}>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Mobile</th>
                            <th>Status</th>
                            <th>Source</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leads.map(l => (
                            <tr key={l._id}>
                              <td style={{ fontWeight: 600 }}>{l.name}</td>
                              <td>{l.mobile}</td>
                              <td>
                                <span className={`status-pill ${l.status.toLowerCase().replace(' ', '')}`} style={{ textTransform: 'lowercase' }}>
                                  {l.status}
                                </span>
                              </td>
                              <td style={{ color: 'var(--text-light)', fontWeight: 500 }}>{l.source || 'hr'}</td>
                              <td>
                                <button 
                                  onClick={() => setSelectedLead(l)} 
                                  className="btn-outline" 
                                  style={{ padding: '6px 16px', fontSize: 12, borderRadius: 6 }}
                                >
                                  Update
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FOLLOW UP TAB */}
            {activeTab === 'follow-up' && (
              <div className="fade-in">
                <div className="content-header" style={{ marginBottom: 12 }}>
                  <h3 style={{ fontSize: 15 }}>Follow-Up Leads</h3>
                </div>

                {leads.filter(l => l.status === 'Follow Up').length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 20 }}>No follow-up leads.</p>
                ) : (
                  <div className="table-card">
                    <div className="table-wrapper">
                      <table className="custom-table" style={{ fontSize: 13 }}>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Mobile</th>
                            <th>Status</th>
                            <th>Source</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leads.filter(l => l.status === 'Follow Up').map(l => (
                            <tr key={l._id}>
                              <td style={{ fontWeight: 600 }}>{l.name}</td>
                              <td>{l.mobile}</td>
                              <td>
                                <span className="status-pill followup" style={{ textTransform: 'lowercase' }}>
                                  follow up
                                </span>
                              </td>
                              <td style={{ color: 'var(--text-light)', fontWeight: 500 }}>{l.source || 'hr'}</td>
                              <td>
                                <button 
                                  onClick={() => setSelectedLead(l)} 
                                  className="btn-outline" 
                                  style={{ padding: '6px 16px', fontSize: 12, borderRadius: 6 }}
                                >
                                  Update
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CONVERT TAB (Image 2) */}
            {activeTab === 'convert' && (
              <div className="fade-in">
                <form onSubmit={handleSaveConversion} className="form-card" style={{ maxWidth: 680, margin: '0 auto' }}>
                  <h3 className="form-title" style={{ fontSize: 16 }}>Mark a Lead as Converted</h3>
                  
                  {convertError && <div style={{ color: '#EF4444', fontSize: 13, marginBottom: 12 }}>{convertError}</div>}
                  {convertSuccess && <div style={{ color: 'var(--status-converted)', fontSize: 13, marginBottom: 12 }}>{convertSuccess}</div>}

                  <div className="form-group">
                    <label className="form-label">Lead</label>
                    {unconvertedLeads.length === 0 ? (
                      <select className="input-field" disabled>
                        <option>No unconverted leads available</option>
                      </select>
                    ) : (
                      <select 
                        className="input-field" 
                        value={selectedLeadId}
                        onChange={(e) => setSelectedLeadId(e.target.value)}
                        style={{ appearance: 'auto' }}
                      >
                        {unconvertedLeads.map(l => (
                          <option key={l._id} value={l._id}>
                            {l.name} — {l.mobile} ({l.status.toLowerCase()})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Joined Role</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="e.g. HR Consultant"
                      value={joinedRole}
                      onChange={(e) => setJoinedRole(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Joined Company</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="e.g. Forge India"
                      value={joinedCompany}
                      onChange={(e) => setJoinedCompany(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary" style={{ marginTop: 8 }}>
                    Save Conversion
                  </button>
                </form>
              </div>
            )}

            {/* BADGES TAB (Image 3) */}
            {activeTab === 'badges' && (
              <div className="fade-in">
                <div className="content-header" style={{ marginBottom: 20 }}>
                  <p style={{ color: 'var(--text-light)', fontSize: 14, fontWeight: 500 }}>
                    Click any badge to award or revoke it. Changes apply instantly.
                  </p>
                </div>

                <div className="badges-grid-layout">
                  {badgeConfigList.map((badge, idx) => {
                    const isActive = hr.badges?.includes(badge.name);
                    return (
                      <button 
                        key={idx}
                        onClick={() => handleToggleBadge(badge.name)}
                        className={`badge-toggle-btn ${isActive ? badge.colorClass : 'inactive'}`}
                      >
                        <span style={{ fontSize: 16 }}>{badge.icon}</span>
                        <span>{badge.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ATTENDANCE TAB */}
            {activeTab === 'attendance' && (
              <div className="fade-in">
                <div className="content-header">
                  <h3>Attendance Events</h3>
                </div>
                {attendance.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 20 }}>No logs found.</p>
                ) : (
                  <div className="table-card">
                    <div className="table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>When</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendance.map((log) => {
                            const date = new Date(log.timestamp);
                            const formattedTime = date.toLocaleString();
                            
                            return (
                              <tr key={log._id}>
                                <td>
                                  <span className="status-pill" style={{ backgroundColor: '#F1F5F9', color: '#1E293B', border: 'none', fontWeight: 600 }}>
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

            {/* REPORT TAB (Image 4) */}
            {activeTab === 'report' && (
              <div className="fade-in">
                <div className="mini-cards-grid" style={{ marginBottom: 32 }}>
                  <div className="mini-card">
                    <span className="mini-card-label">Total Leads</span>
                    <span className="mini-card-val">{metrics.totalLeads}</span>
                  </div>
                  <div className="mini-card gradient">
                    <span className="mini-card-label">Converted</span>
                    <span className="mini-card-val">{metrics.converted}</span>
                  </div>
                  <div className="mini-card">
                    <span className="mini-card-label">Follow-Up</span>
                    <span className="mini-card-val">{metrics.followUp}</span>
                  </div>
                  <div className="mini-card">
                    <span className="mini-card-label">Exemption</span>
                    <span className="mini-card-val">{metrics.exemption}</span>
                  </div>
                  <div className="mini-card">
                    <span className="mini-card-label">Not Interested</span>
                    <span className="mini-card-val">{metrics.notInterested}</span>
                  </div>
                  <div className="mini-card">
                    <span className="mini-card-label">New</span>
                    <span className="mini-card-val">{newLeadsCount}</span>
                  </div>
                  <div className="mini-card">
                    <span className="mini-card-label">Logins</span>
                    <span className="mini-card-val">{metrics.loginsCount}</span>
                  </div>
                  <div className="mini-card gradient">
                    <span className="mini-card-label">Conversion %</span>
                    <span className="mini-card-val">{metrics.conversionRate}%</span>
                  </div>
                </div>

                <button onClick={handleDownloadReport} className="btn-primary">
                  <Download size={16} /> Download .txt Report
                </button>
              </div>
            )}

            {/* ACCOUNT TAB (Image 5) */}
            {activeTab === 'account' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                
                {/* Reset Password Card */}
                <form onSubmit={handleResetPassword} className="form-card">
                  <h3 className="form-title" style={{ fontSize: 16, borderBottom: 'none', paddingBottom: 0, marginBottom: 16 }}>
                    <KeyRound size={18} /> Reset Password
                  </h3>
                  
                  {passwordError && <div style={{ color: '#EF4444', fontSize: 13, marginBottom: 12 }}>{passwordError}</div>}
                  {passwordSuccess && <div style={{ color: 'var(--status-converted)', fontSize: 13, marginBottom: 12 }}>{passwordSuccess}</div>}

                  <div className="form-group" style={{ marginBottom: 16 }}>
                    <input 
                      type="password" 
                      className="input-field" 
                      placeholder="New password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  
                  <button type="submit" className="btn-primary">Save</button>
                </form>

                {/* Danger Zone Card */}
                <div className="form-card" style={{ borderColor: '#FEE2E2', backgroundColor: '#FFF5F5' }}>
                  <h3 className="form-title" style={{ fontSize: 16, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <AlertTriangle size={18} /> Danger Zone
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 16 }}>
                    Permanently delete this consultant along with their leads & attendance.
                  </p>
                  <button 
                    type="button" 
                    onClick={handleDeleteConsultant} 
                    className="btn-primary" 
                    style={{ backgroundColor: '#DC2626' }}
                  >
                    <Trash2 size={16} /> Delete Consultant
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>
      </div>

      {/* Modal: Update Lead Status & Notes */}
      {selectedLead && (
        <LeadModal 
          lead={selectedLead} 
          token={token} 
          onClose={() => {
            setSelectedLead(null);
            fetchHRDetails();
          }} 
        />
      )}
    </div>
  );
}

// Simple spark decoration
const SparklesIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: '#FFC72C', display: 'inline-block' }}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M6.3 17.7l2.8-2.8M14.9 9.1l2.8-2.8" />
  </svg>
);

export default HRDetailModal;
