import React, { useState } from 'react';
import { API_BASE } from '../App';

function LeadModal({ lead, token, onClose }) {
  const extractLanguage = (text) => {
    const match = text.match(/Language:\s*(.*?)(?:\n|$)/);
    return match ? match[1] : '';
  };
  
  const extractCleanNotes = (text) => {
    return text.replace(/Language:\s*.*?(?:\n|$)/, '').trim();
  };

  const [status, setStatus] = useState(lead.status);
  const [language, setLanguage] = useState(extractLanguage(lead.notes || ''));
  const [notes, setNotes] = useState(extractCleanNotes(lead.notes || ''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalNotes = notes;
      if (status === 'Exemption' && language) {
        finalNotes = `Language: ${language}\n${notes}`.trim();
      }

      const res = await fetch(`${API_BASE}/leads/${lead._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, notes: finalNotes })
      });

      if (!res.ok) {
        throw new Error('Failed to update lead details.');
      }

      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 440, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <h2 className="modal-title">Update Lead Status</h2>
          <button type="button" className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body" style={{ overflowY: 'auto', flex: 1 }}>
            {error && <p style={{ color: '#EF4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
            
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-light)', fontWeight: 600, marginBottom: 4 }}>CANDIDATE NAME</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-dark)' }}>{lead.name}</div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-light)', fontWeight: 600, marginBottom: 4 }}>MOBILE NUMBER</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-dark)' }}>{lead.mobile}</div>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                {[
                  { value: 'New', label: 'new' },
                  { value: 'Follow Up', label: 'followup' },
                  { value: 'Exemption', label: 'exemption' },
                  { value: 'Not Interested', label: 'not interested' }
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      border: status === opt.value ? '2px solid var(--primary-color)' : '2px solid var(--border-color)',
                      backgroundColor: status === opt.value ? 'var(--primary-color)' : 'var(--card-bg)',
                      color: status === opt.value ? '#FFFFFF' : 'var(--text-dark)',
                      fontWeight: 600,
                      fontSize: '14px',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {status === 'Exemption' && (
              <div className="form-group" style={{ animation: 'fadeIn 0.3s', marginBottom: '16px' }}>
                <label className="form-label" style={{ marginBottom: '6px', display: 'block' }}>Language spoken</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Telugu, Tamil..."
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Conversion Notes / Remarks</label>
              <textarea 
                className="input-field" 
                rows={4}
                placeholder="Enter remarks, languages spoken, callback timing, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{ resize: 'none' }}
              ></textarea>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-outline" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LeadModal;
