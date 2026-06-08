import React, { useState, useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';

const clockOutQuotes = [
  "Great work today! Switch off, recharge, and come back stronger. 💫",
  "You've put in the effort. Now it's time to rest and enjoy your evening! 🌙",
  "Leave your work at the desk. See you tomorrow for another great day! 🚀",
  "Closing time! Be proud of what you accomplished today. Have a great night! 🌟",
  "Every sunset is an opportunity to reset. Have a relaxing evening! 🌅",
  "Work is done! Time to focus on yourself and your loved ones. See you soon! 🏡",
  "Awesome job today. Take a deep breath, log off, and relax! 💆‍♀️"
];

function ClockOutModal({ isOpen, onConfirm, onCancel }) {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Pick a quote based on the day of the year so it changes daily
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      const diff = now - start;
      const oneDay = 1000 * 60 * 60 * 24;
      const dayOfYear = Math.floor(diff / oneDay);
      
      setQuote(clockOutQuotes[dayOfYear % clockOutQuotes.length]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ 
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999 
    }}>
      <div 
        className="modal-content fade-in" 
        style={{ 
          background: 'linear-gradient(135deg, #0056D2 0%, #0ea5e9 50%, #FFC72C 100%)',
          color: 'white',
          textAlign: 'center',
          padding: '40px 32px',
          borderRadius: '24px',
          border: 'none',
          boxShadow: '0 25px 50px -12px rgba(0, 86, 210, 0.5)',
          position: 'relative',
          maxWidth: '500px',
          width: '90%'
        }}
      >
        <button 
          onClick={onCancel}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: 'rgba(255, 255, 255, 0.7)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={24} strokeWidth={2.5} />
        </button>

        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          marginBottom: '16px' 
        }}>
          <Sparkles size={56} strokeWidth={2} color="#FFC72C" />
        </div>

        <h2 style={{ 
          fontSize: '32px', 
          fontWeight: 800, 
          marginBottom: '20px',
          letterSpacing: '-0.5px'
        }}>
          See you tomorrow!
        </h2>

        <p style={{ 
          fontSize: '20px', 
          lineHeight: 1.5, 
          marginBottom: '32px',
          fontWeight: 500,
          opacity: 0.95
        }}>
          {quote}
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <button 
            onClick={onCancel}
            style={{
              background: 'transparent',
              color: 'white',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              padding: '12px 32px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.8)';
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            Stay
          </button>

          <button 
            onClick={onConfirm}
            style={{
              background: '#FFC72C', 
              color: '#0F172A',
              border: 'none',
              padding: '12px 32px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(255, 199, 44, 0.3)',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Clock Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClockOutModal;
