import React, { useState, useEffect } from 'react';
import { API_BASE } from '../App';
import { Coffee, LogOut, Plus, RefreshCw, Send, Sparkles, Smartphone, Mail } from 'lucide-react';
import LeadModal from './LeadModal';
import DailyQuoteModal from './DailyQuoteModal';
import BreakQuoteModal from './BreakQuoteModal';
import ClockOutModal from './ClockOutModal';

function HRDashboard({ token, user, onLogout, onUserUpdate }) {
  const [activeTab, setActiveTab] = useState('new-leads'); // new-leads, own-leads, follow-up, converted, profile
  const [leads, setLeads] = useState([]);
  const [currentUser, setCurrentUser] = useState(user);
  const [loading, setLoading] = useState(true);
  
  // Profile specific states (Image 3)
  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  
  // Lead Update Modal state
  const [selectedLead, setSelectedLead] = useState(null);
  
  // Break Modal state
  const [showBreakModal, setShowBreakModal] = useState(false);
  
  // Clock Out Modal state
  const [showClockOutModal, setShowClockOutModal] = useState(false);
  
  // Own Lead Form state
  const [singleName, setSingleName] = useState('');
  const [singleMobile, setSingleMobile] = useState('');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [leadFormError, setLeadFormError] = useState('');
  const [leadFormSuccess, setLeadFormSuccess] = useState('');

  const fetchHRData = async () => {
    setLoading(true);
    try {
      const resLeads = await fetch(`${API_BASE}/leads/my`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const leadsData = await resLeads.json();
      setLeads(leadsData);

      const stored = JSON.parse(localStorage.getItem('user'));
      setCurrentUser(stored);
    } catch (err) {
      console.error('Error fetching HR data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfileData = async () => {
    setProfileLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setProfileData(data);
      }
    } catch (err) {
      console.error('Error fetching profile stats:', err);
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    fetchHRData();
  }, [token]);

  useEffect(() => {
    if (activeTab === 'profile') {
      fetchProfileData();
    }
  }, [activeTab]);

  const handleToggleBreak = async () => {
    try {
      const res = await fetch(`${API_BASE}/attendance/break`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const updatedUser = await res.json();
      if (res.ok) {
        onUserUpdate(updatedUser);
        setCurrentUser(updatedUser);
        if (updatedUser.status === 'break') {
          setShowBreakModal(true);
        }
        fetchHRData();
        if (activeTab === 'profile') fetchProfileData();
      }
    } catch (err) {
      console.error('Error toggling break:', err);
    }
  };

  const handleToggleWFH = async () => {
    try {
      const res = await fetch(`${API_BASE}/attendance/wfh`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const updatedUser = await res.json();
      if (res.ok) {
        onUserUpdate(updatedUser);
        setCurrentUser(updatedUser);
        fetchHRData();
        if (activeTab === 'profile') fetchProfileData();
      }
    } catch (err) {
      console.error('Error toggling WFH:', err);
    }
  };

  const handleClockIn = async () => {
    try {
      const res = await fetch(`${API_BASE}/attendance/clock-in`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.user) {
        onUserUpdate(data.user);
        setCurrentUser(data.user);
        fetchHRData();
        if (activeTab === 'profile') fetchProfileData();
      }
    } catch (err) {
      console.error('Error clocking in:', err);
    }
  };

  const handleClockOut = () => {
    setShowClockOutModal(true);
  };

  const confirmClockOut = async () => {
    try {
      const res = await fetch(`${API_BASE}/attendance/clock-out`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.user) {
        onUserUpdate(data.user);
        setCurrentUser(data.user);
        fetchHRData();
        if (activeTab === 'profile') fetchProfileData();
        setShowClockOutModal(false);
      }
    } catch (err) {
      console.error('Error clocking out:', err);
    }
  };

  const handleAddSingleLead = async (e) => {
    e.preventDefault();
    setLeadFormError('');
    setLeadFormSuccess('');

    try {
      const res = await fetch(`${API_BASE}/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: singleName, mobile: singleMobile })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to add lead.');
      }

      setSingleName('');
      setSingleMobile('');
      setLeadFormSuccess('Lead successfully added!');
      fetchHRData();
    } catch (err) {
      setLeadFormError(err.message);
    }
  };

  const handleAddBulkLeads = async (e) => {
    e.preventDefault();
    setLeadFormError('');
    setLeadFormSuccess('');

    try {
      const res = await fetch(`${API_BASE}/leads/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: bulkText })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to parse/add bulk leads.');
      }

      setBulkText('');
      setLeadFormSuccess(`Successfully imported ${data.length} leads!`);
      fetchHRData();
    } catch (err) {
      setLeadFormError(err.message);
    }
  };

  // Filter leads by tab
  const newLeads = leads.filter(l => l.status === 'New' && l.source === 'admin');
  const ownLeads = leads.filter(l => l.status === 'New' && l.source === 'hr');
  const followUpLeads = leads.filter(l => l.status === 'Follow Up' || l.status === 'Exemption');
  const convertedLeads = leads.filter(l => l.status === 'Converted');

  const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const isClockedIn = currentUser.status !== 'inactive';
  const isOnBreak = currentUser.status === 'break';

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
          <span className="role-tag hr">HR Consultant</span>
        </div>
        
        <div className="header-right">
          {/* Work From Home Toggle */}
          <div className="toggle-wrapper">
            <span>🏠 WFH</span>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={currentUser.wfhStatus || false} 
                onChange={handleToggleWFH}
              />
              <span className="slider"></span>
            </label>
          </div>

          {/* Clock In / Break Button */}
          {!isClockedIn ? (
            <button 
              onClick={handleClockIn} 
              className="btn-primary" 
              style={{ backgroundColor: '#10B981', borderColor: '#10B981', padding: '8px 16px', fontWeight: 600 }}
            >
              <span>Clock In</span>
            </button>
          ) : (
            <>
              <button 
                onClick={handleClockOut} 
                className="btn-primary" 
                style={{ backgroundColor: '#EF4444', borderColor: '#EF4444', padding: '8px 16px', fontWeight: 600, marginRight: 8 }}
              >
                <span>Clock Out</span>
              </button>
              <button 
                onClick={handleToggleBreak} 
                className="btn-outline" 
                style={{ 
                  backgroundColor: isOnBreak ? '#FEF3C7' : 'var(--card-bg)',
                  borderColor: isOnBreak ? '#F59E0B' : 'var(--border-color)',
                  color: isOnBreak ? '#D97706' : 'var(--text-dark)'
                }}
              >
                <Coffee size={16} />
                <span>{isOnBreak ? 'Resume Work' : 'Take Break'}</span>
              </button>
            </>
          )}

          <button onClick={fetchHRData} className="btn-outline" style={{ padding: 6, borderRadius: '50%' }}>
            <RefreshCw size={14} />
          </button>
          
          <button onClick={onLogout} className="btn-logout">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="dashboard-body">
        {/* Banner with Profile Info */}
        <div className="dashboard-banner">
          <div className="banner-avatar">{initials}</div>
          <div className="banner-info">
            <h2>Welcome back,</h2>
            <h1>
              {currentUser.name}
              <Sparkles size={24} style={{ color: 'var(--secondary-color)', display: 'inline-block', marginLeft: 6 }} />
            </h1>
            <div className="banner-badges">
              {currentUser.badges?.map((badge, idx) => (
                <span 
                  key={idx} 
                  className={`badge-pill ${badge.toLowerCase() === 'newbie' ? 'newbie' : 'activebee'}`}
                >
                  {badge === 'Newbie' ? '🌱' : '🐝'} {badge}
                </span>
              ))}
              {currentUser.wfhStatus && (
                <span className="badge-pill" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                  🏠 Work From Home
                </span>
              )}
              {isOnBreak && (
                <span className="badge-pill" style={{ backgroundColor: '#EF4444', color: 'white', borderColor: '#EF4444' }}>
                  ☕ On Break
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="tabs-nav">
          <button 
            className={`tab-btn ${activeTab === 'new-leads' ? 'active' : ''}`}
            onClick={() => setActiveTab('new-leads')}
          >
            New Leads
          </button>
          <button 
            className={`tab-btn ${activeTab === 'own-leads' ? 'active' : ''}`}
            onClick={() => setActiveTab('own-leads')}
          >
            Own Leads
          </button>
          <button 
            className={`tab-btn ${activeTab === 'follow-up' ? 'active' : ''}`}
            onClick={() => setActiveTab('follow-up')}
          >
            Follow Up
          </button>
          <button 
            className={`tab-btn ${activeTab === 'converted' ? 'active' : ''}`}
            onClick={() => setActiveTab('converted')}
          >
            Converted
          </button>
          <button 
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
        </div>

        {/* Tab 1: New Leads */}
        {activeTab === 'new-leads' && (
          <div className="fade-in">
            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 40 }}>Loading Leads...</p>
            ) : newLeads.length === 0 ? (
              <div className="table-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-light)' }}>
                No new leads available. Go to "Own Leads" to add more candidates.
              </div>
            ) : (
              <div className="table-card">
                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Mobile</th>
                        <th>Status</th>
                        <th>Notes</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {newLeads.map(l => (
                        <tr key={l._id}>
                          <td style={{ fontWeight: 600 }}>{l.name}</td>
                          <td>
                            <a href={`tel:${l.mobile}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 500 }}>
                              {l.mobile}
                            </a>
                          </td>
                          <td>
                            <span className="status-pill new">New</span>
                          </td>
                          <td style={{ color: 'var(--text-light)' }}>{l.notes || '—'}</td>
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

        {/* Tab 2: Own Leads Form */}
        {activeTab === 'own-leads' && (
          <div className="fade-in">
            <div className="form-card" style={{ maxWidth: 800, margin: '0 auto' }}>
              <div className="form-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 className="form-title" style={{ margin: 0 }}>
                  <Plus size={20} />
                  {bulkMode ? 'Paste Multiple Candidates' : 'Add Your Own Lead'}
                </h3>
                <button 
                  type="button" 
                  onClick={() => {
                    setBulkMode(!bulkMode);
                    setLeadFormError('');
                    setLeadFormSuccess('');
                  }}
                  className="btn-outline"
                  style={{ fontSize: 12 }}
                >
                  {bulkMode ? 'Add Single Lead' : 'Add Multiple (Bulk)'}
                </button>
              </div>

              {leadFormError && (
                <div style={{ color: '#EF4444', backgroundColor: '#FFF5F5', padding: '12px 16px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
                  {leadFormError}
                </div>
              )}
              {leadFormSuccess && (
                <div style={{ color: 'var(--status-converted)', backgroundColor: '#ECFDF5', padding: '12px 16px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
                  {leadFormSuccess}
                </div>
              )}

              {!bulkMode ? (
                <form onSubmit={handleAddSingleLead}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Candidate Name</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        placeholder="Candidate name"
                        value={singleName}
                        onChange={(e) => setSingleName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Mobile Number</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        placeholder="10-digit mobile"
                        value={singleMobile}
                        onChange={(e) => setSingleMobile(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary" style={{ marginTop: 8 }}>
                    Add Lead
                  </button>
                  <div>
                    <button 
                      type="button" 
                      onClick={() => setBulkMode(true)} 
                      className="paste-multiple-link"
                    >
                      Or paste multiple (Name, Mobile per line)
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleAddBulkLeads}>
                  <div className="form-group">
                    <label className="form-label">Leads Text List (Format: Name, Mobile - one per line)</label>
                    <textarea 
                      className="input-field" 
                      rows={6}
                      placeholder={`Arjun Kumar, 9000000001\nSneha Iyer, 9000000002`}
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      required
                      style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn-primary" style={{ marginTop: 8 }}>
                    <Send size={14} /> Import Leads
                  </button>
                </form>
              )}
            </div>

            {/* Own Leads Table */}
            <div style={{ marginTop: 40 }}>
              <div className="content-header">
                <h2>Your Added Leads</h2>
                <p>Leads you've manually added (New status)</p>
              </div>
              
              {ownLeads.length === 0 ? (
                <div className="table-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-light)' }}>
                  You haven't added any new leads yet.
                </div>
              ) : (
                <div className="table-card">
                  <div className="table-wrapper">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Mobile</th>
                          <th>Source</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ownLeads.map(l => (
                          <tr key={l._id}>
                            <td style={{ fontWeight: 600 }}>{l.name}</td>
                            <td>
                              <a href={`tel:${l.mobile}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 500 }}>
                                {l.mobile}
                              </a>
                            </td>
                            <td>
                              <span className="status-pill new">Self Added</span>
                            </td>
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
          </div>
        )}

        {/* Tab 3: Follow Up (Image 1) */}
        {activeTab === 'follow-up' && (
          <div className="fade-in">
            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 40 }}>Loading Leads...</p>
            ) : followUpLeads.length === 0 ? (
              <div className="table-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-light)' }}>
                No active follow-ups or exemptions logged.
              </div>
            ) : (
              <div className="table-card">
                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Mobile</th>
                        <th>Status</th>
                        <th>Notes</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {followUpLeads.map(l => (
                        <tr key={l._id}>
                          <td style={{ fontWeight: 600 }}>{l.name}</td>
                          <td>
                            <a href={`tel:${l.mobile}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 500 }}>
                              {l.mobile}
                            </a>
                          </td>
                          <td>
                            <span className={`status-pill ${l.status.toLowerCase().replace(' ', '')}`}>
                              {l.status}
                            </span>
                          </td>
                          <td style={{ color: 'var(--text-dark)', fontSize: 13 }}>{l.notes || '—'}</td>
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

        {/* Tab 4: Converted (Image 2) */}
        {activeTab === 'converted' && (
          <div className="fade-in">
            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 40 }}>Loading Leads...</p>
            ) : convertedLeads.length === 0 ? (
              <div className="table-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-light)' }}>
                No converted leads yet. Keep pushing!
              </div>
            ) : (
              <div className="table-card">
                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Mobile</th>
                        <th>Status</th>
                        <th>Notes</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {convertedLeads.map(l => (
                        <tr key={l._id}>
                          <td style={{ fontWeight: 600 }}>{l.name}</td>
                          <td>
                            <a href={`tel:${l.mobile}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 500 }}>
                              {l.mobile}
                            </a>
                          </td>
                          <td>
                            <span className="status-pill converted">Converted</span>
                          </td>
                          <td style={{ color: 'var(--text-dark)', fontSize: 13 }}>{l.notes || '—'}</td>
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

        {/* Tab 5: Profile (Image 3) */}
        {activeTab === 'profile' && (
          <div className="fade-in">
            {profileLoading || !profileData ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: 40 }}>Loading Profile...</p>
            ) : (
              <div className="profile-layout-grid">
                
                {/* Left Card */}
                <div className="profile-left-card">
                  <div className="profile-card-avatar">{initials}</div>
                  <h2 className="profile-card-name">{profileData.hr.name}</h2>
                  <div className="profile-card-contact">
                    <div className="contact-item">
                      <Mail size={14} /> <span>{profileData.hr.email}</span>
                    </div>
                    <div className="contact-item">
                      <Smartphone size={14} /> <span>{profileData.hr.mobile}</span>
                    </div>
                  </div>
                  
                  {/* Rating Indicator */}
                  <div className="profile-rating-wrapper">
                    <div className="rating-value">
                      {profileData.stats.rating.toFixed(1)} <span style={{ color: '#FFC72C', fontSize: 18 }}>★</span>
                    </div>
                    <div className="rating-label">Profile Rating</div>
                  </div>
                </div>

                {/* Right Cards Stack */}
                <div className="profile-right-stack">
                  
                  {/* Badges Earned Card */}
                  <div className="profile-sub-card">
                    <h3 className="profile-card-section-title">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 8, display: 'inline-block', verticalAlign: 'middle' }}>
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                      Badges Earned
                    </h3>
                    <div className="profile-badges-row">
                      {profileData.hr.badges?.length === 0 ? (
                        <p style={{ color: 'var(--text-light)', fontSize: 13 }}>No badges awarded yet.</p>
                      ) : (
                        profileData.hr.badges?.map((badge, idx) => (
                          <span 
                            key={idx} 
                            className={`badge-pill ${badge.toLowerCase() === 'newbie' ? 'newbie' : 'activebee'}`}
                            style={{ display: 'inline-flex', verticalAlign: 'middle' }}
                          >
                            {badge === 'Newbie' ? '🌱' : '🐝'} {badge}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Performance Card */}
                  <div className="profile-sub-card">
                    <h3 className="profile-card-section-title">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 8, display: 'inline-block', verticalAlign: 'middle' }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Performance
                    </h3>
                    
                    <div className="profile-metrics-blocks">
                      <div className="profile-metric-box">
                        <span className="box-val">{profileData.stats.totalLeads}</span>
                        <span className="box-lbl">Total Leads</span>
                      </div>
                      <div className="profile-metric-box gradient">
                        <span className="box-val">{profileData.stats.converted}</span>
                        <span className="box-lbl">Converted</span>
                      </div>
                      <div className="profile-metric-box">
                        <span className="box-val">{profileData.stats.loginsCount}</span>
                        <span className="box-lbl">Logins</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal: Update Lead Status & Notes */}
      {selectedLead && (
        <LeadModal 
          lead={selectedLead} 
          token={token} 
          onClose={() => {
            setSelectedLead(null);
            fetchHRData();
            if (activeTab === 'profile') fetchProfileData();
          }} 
        />
      )}

      {/* Daily Motivation Modal */}
      <DailyQuoteModal userName={currentUser.name} />

      {/* Break Time Modal */}
      <BreakQuoteModal isOpen={showBreakModal} onClose={() => setShowBreakModal(false)} />

      {/* Clock Out Modal */}
      <ClockOutModal 
        isOpen={showClockOutModal} 
        onCancel={() => setShowClockOutModal(false)} 
        onConfirm={confirmClockOut} 
      />
    </div>
  );
}

export default HRDashboard;
