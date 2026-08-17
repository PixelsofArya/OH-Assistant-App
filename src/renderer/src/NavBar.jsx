import React, { useState, useEffect } from 'react';
// 1. IMPORT THE LOGO DIRECTLY SO VITE BUNDLES IT
import logoImg from './assets/logo.png'; // <-- Ensure the filename matches what is in your assets folder!

function NavBar() {
  // ==========================================
  // --- UPDATE STATE & LOGIC ---
  // ==========================================
  const [updateReady, setUpdateReady] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    // 1. Listen for the REAL update event from Electron
    if (window.api && window.api.onUpdateReady) {
      window.api.onUpdateReady(() => {
        setUpdateReady(true);
      });
    }
  }, []);

  const handleUpdateClick = () => {
    setIsUpdating(true);
    
    // Give the UI 2 seconds to show the loading animation before triggering the restart
    setTimeout(() => {
      if (window.api && window.api.restartAndInstall) {
        window.api.restartAndInstall();
      }
      // Reset state so the screen clears cleanly
      setIsUpdating(false);
      setUpdateReady(false);
    }, 2000);
  };
  // ==========================================

  const controlButtonStyle = {
    backgroundColor: 'transparent',
    color: '#fff',
    border: 'none',
    fontSize: '16px',
    cursor: 'pointer',
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    transition: 'background-color 0.2s, color 0.2s',
  };

  const supportButtonStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    marginRight: '6px',
    backgroundColor: 'transparent',
    border: '1px solid #2a2a35',
    borderRadius: '6px',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  const handleSupportClick = () => {
    // Your actual Ko-fi link
    window.open('https://ko-fi.com/aryadeepbarai', '_blank');
  };

  return (
    <>
      {/* INJECTED CSS ANIMATIONS FOR THE UPDATE BUTTON AND SCREEN */}
      <style>{`
        @keyframes pulse-green {
          0% { box-shadow: 0 0 0 0 rgba(67, 181, 129, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(67, 181, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(67, 181, 129, 0); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .update-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #43b581;
          color: #ffffff;
          border: none;
          padding: 4px 12px;
          margin-right: 10px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
          animation: pulse-green 2s infinite;
          transition: transform 0.2s, background 0.2s;
        }
        .update-btn:hover {
          background: #3ca374;
          transform: translateY(-1px);
        }
        .updating-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(11, 11, 16, 0.95);
          backdrop-filter: blur(8px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 99999;
          color: #ffffff;
        }
        .update-spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #1a1a24;
          border-top: 4px solid #5dbcd2;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin-bottom: 20px;
        }
      `}</style>

      <nav style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '10px 15px', 
        backgroundColor: '#111118', 
        borderBottom: '2px solid #5dbcd2', // Soft Matte Blue
        WebkitAppRegion: 'drag' 
      }}>
        
        {/* App Title & Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img 
            src={logoImg} 
            alt="Logo" 
            style={{ 
              width: '22px', 
              height: '22px', 
              objectFit: 'contain',
              filter: 'drop-shadow(0px 0px 4px rgba(93, 188, 210, 0.4))' // Subtle cyan glow behind the logo
            }} 
          />
          <h2 style={{ 
            margin: '0', 
            color: '#5dbcd2', 
            letterSpacing: '2px',
            fontSize: '17px',
            textTransform: 'uppercase',
            fontWeight: 'bold'
          }}>
            OH Assistant
          </h2>
        </div>
        
        {/* Right Side: Update, Support & Window Controls */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center',
          gap: '5px',
          WebkitAppRegion: 'no-drag' 
        }}>
          
          {/* DISCORD-STYLE UPDATE BUTTON */}
          {updateReady && (
            <button className="update-btn" onClick={handleUpdateClick} title="Install Update">
              <span>🚀</span> Update Ready
            </button>
          )}

          {/* Support Button */}
          <button
            style={supportButtonStyle}
            onClick={handleSupportClick}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1a1a24';
              e.currentTarget.style.borderColor = '#5dbcd2';
              e.currentTarget.style.color = '#5dbcd2';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.borderColor = '#2a2a35';
              e.currentTarget.style.color = '#ffffff';
            }}
            title="Support the Project"
          >
            <span style={{ fontSize: '13px' }}>☕</span>
            <span>Support</span>
          </button>

          {/* Minimize Button */}
          <button 
            style={controlButtonStyle} 
            onClick={() => window.api.minimize()}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#2a2a35'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
            title="Minimize"
          >
            —
          </button>

          {/* Maximize Button */}
          <button 
            style={controlButtonStyle} 
            onClick={() => window.api.maximize()}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#2a2a35'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
            title="Maximize"
          >
            ☐
          </button>

          {/* Close Button */}
          <button 
            style={{ ...controlButtonStyle, color: '#e06c75', fontWeight: 'bold' }} 
            onClick={() => window.api.close()}
            onMouseEnter={(e) => { e.target.style.backgroundColor = '#e06c75'; e.target.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#e06c75'; }}
            title="Close"
          >
            ✕
          </button>
        </div>
      </nav>

      {/* FULL SCREEN RESTART OVERLAY */}
      {isUpdating && (
        <div className="updating-overlay">
          <div className="update-spinner"></div>
          <h2 style={{ letterSpacing: '1px', marginBottom: '8px', margin: 0, fontWeight: 800 }}>INSTALLING UPDATE...</h2>
          <p style={{ color: '#888899', fontSize: '14px', margin: 0, marginTop: '8px' }}>OH Assistant will restart in a moment</p>
        </div>
      )}
    </>
  );
}

export default NavBar;