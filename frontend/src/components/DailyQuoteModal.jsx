import React, { useState, useEffect } from 'react';

const quotes = [
  {
    quote: "Success is the sum of small efforts, repeated day in and day out.",
    author: "Robert Collier",
    message: "Rise and shine! Today is a fresh page — full of possibilities, conversations, and breakthroughs waiting to happen. Trust your skills, stay kind on every call, and remember: one yes can change everything. You've got this! 🌞"
  },
  {
    quote: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
    message: "A new day brings new opportunities. Approach each conversation with enthusiasm and empathy. Your energy is contagious and can turn a simple call into a successful connection. Let's make it a great day! ✨"
  },
  {
    quote: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson",
    message: "Persistence is your superpower. Every 'No' brings you closer to a 'Yes'. Keep pushing forward, stay focused, and celebrate the small wins along the way. You have what it takes to succeed today! 🚀"
  },
  {
    quote: "The future depends on what you do today.",
    author: "Mahatma Gandhi",
    message: "Every effort you make today builds the foundation for your success tomorrow. Take a deep breath, smile, and dial with confidence. You are capable of amazing things! 🌟"
  },
  {
    quote: "Your positive action combined with positive thinking results in success.",
    author: "Shiv Khera",
    message: "Start the day with a positive mindset! Believe in the value you offer to candidates. Your guidance can change someone's career path. Go out there and make a difference today! 🎯"
  }
];

function DailyQuoteModal({ userName, onClose }) {
  const [isVisible, setIsVisible] = useState(false);
  const [dailyContent, setDailyContent] = useState(quotes[0]);

  useEffect(() => {
    // Determine the quote based on the day of the year
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    
    setDailyContent(quotes[dayOfYear % quotes.length]);
    
    // Check if we've already shown this today
    const lastShownDate = localStorage.getItem('lastQuoteShownDate');
    const todayStr = now.toISOString().split('T')[0];
    
    if (lastShownDate !== todayStr) {
      // Small delay for better UX
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    const todayStr = new Date().toISOString().split('T')[0];
    localStorage.setItem('lastQuoteShownDate', todayStr);
    if (onClose) onClose();
  };

  if (!isVisible) return null;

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
        className="modal-content" 
        style={{ 
          background: 'linear-gradient(135deg, #0056D2 0%, #0ea5e9 50%, #FFC72C 100%)',
          color: 'white',
          textAlign: 'center',
          padding: '40px 32px',
          border: 'none',
          boxShadow: '0 25px 50px -12px rgba(0, 86, 210, 0.5)',
          position: 'relative',
          maxWidth: '550px'
        }}
      >
        <button 
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '4px',
            lineHeight: 1
          }}
        >
          ×
        </button>

        <div style={{ 
          fontSize: '64px', 
          lineHeight: 1, 
          color: '#FFC72C', 
          marginBottom: '16px',
          fontFamily: 'serif',
          fontStyle: 'italic'
        }}>
          "
        </div>

        <h2 style={{ 
          fontSize: '28px', 
          fontWeight: 800, 
          marginBottom: '24px',
          textShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          Good Morning, {userName.split(' ')[0]}! 🌅
        </h2>

        <div style={{ marginBottom: '32px' }}>
          <p style={{ 
            fontSize: '20px', 
            fontStyle: 'italic', 
            fontWeight: 500,
            lineHeight: 1.4,
            marginBottom: '12px'
          }}>
            "{dailyContent.quote}"
          </p>
          <p style={{ fontSize: '14px', opacity: 0.9 }}>
            — {dailyContent.author}
          </p>
        </div>

        <p style={{ 
          fontSize: '15px', 
          lineHeight: 1.6, 
          marginBottom: '32px',
          opacity: 0.95
        }}>
          {dailyContent.message}
        </p>

        <button 
          onClick={handleClose}
          style={{
            background: '#FFC72C',
            color: '#1E293B',
            border: 'none',
            padding: '12px 32px',
            borderRadius: '24px',
            fontSize: '16px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(255, 199, 44, 0.4)',
            transition: 'transform 0.2s, boxShadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(255, 199, 44, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 199, 44, 0.4)';
          }}
        >
          Let's go! 🚀
        </button>
      </div>
    </div>
  );
}

export default DailyQuoteModal;
