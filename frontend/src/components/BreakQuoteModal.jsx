import React, { useState, useEffect } from 'react';
import { Coffee, X } from 'lucide-react';

const breakQuotes = [
  "Even the sharpest sword needs to rest in its sheath. Enjoy your break! 🌿",
  "A moment of rest is not a waste of time, it's an investment in your next hour. ☕",
  "Step back, take a breath, and let your mind recharge. You've earned it! 🔋",
  "Sometimes the most productive thing you can do is relax. Unplug for a bit! 🌼",
  "Clear your mind, stretch your legs, and come back stronger. Enjoy the pause! 🧘‍♀️",
  "Great ideas often happen when you aren't trying so hard. Have a great break! ✨",
  "Refuel your energy so you can finish the day strong. Take it easy! 🛋️"
];

function BreakQuoteModal({ isOpen, onClose }) {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Pick a random quote each time they open it
      const randomIndex = Math.floor(Math.random() * breakQuotes.length);
      setQuote(breakQuotes[randomIndex]);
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
      backgroundColor: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999 
    }}>
      <div 
        className="modal-content fade-in" 
        style={{ 
          background: '#FFD100', // Yellow background from screenshot
          color: '#0F172A',
          textAlign: 'center',
          padding: '40px 32px',
          borderRadius: '24px',
          border: 'none',
          boxShadow: '0 25px 50px -12px rgba(255, 209, 0, 0.4)',
          position: 'relative',
          maxWidth: '450px',
          width: '90%'
        }}
      >
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: '#0F172A',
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
          <Coffee size={56} strokeWidth={2} color="#0F172A" />
        </div>

        <h2 style={{ 
          fontSize: '28px', 
          fontWeight: 800, 
          marginBottom: '20px',
          letterSpacing: '-0.5px'
        }}>
          Break Time
        </h2>

        <p style={{ 
          fontSize: '18px', 
          lineHeight: 1.5, 
          marginBottom: '32px',
          fontWeight: 500,
          opacity: 0.9
        }}>
          {quote}
        </p>

        <button 
          onClick={onClose}
          style={{
            background: '#1D4ED8', // Blue button from screenshot
            color: '#FFFFFF',
            border: 'none',
            padding: '12px 40px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(29, 78, 216, 0.3)',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          OK
        </button>
      </div>
    </div>
  );
}

export default BreakQuoteModal;
