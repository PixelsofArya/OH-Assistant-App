const softBlue = '#5dbcd2'; // Soft Matte Stardust Blue
const softRed = '#e06c75';  // Soft Matte Deviant Red

const cardStyle = { 
  backgroundColor: '#111118', 
  padding: '24px', 
  borderRadius: '8px', 
  border: '1px solid #2a2a35', 
  marginBottom: '20px',
};

// --- COMPACT TOGGLE COMPONENT ---
const CompactToggle = ({ enabled, onToggle, tooltip }) => (
  <div 
    onClick={onToggle}
    title={tooltip}
    style={{
      width: '36px', height: '20px', borderRadius: '10px',
      backgroundColor: enabled ? softBlue : '#1a1a24',
      position: 'relative', cursor: 'pointer', flexShrink: 0,
      transition: 'background-color 0.2s ease',
      border: `1px solid ${enabled ? softBlue : '#3b3b4f'}`,
    }}
  >
    <div style={{
      width: '14px', height: '14px', borderRadius: '50%', 
      backgroundColor: enabled ? '#0b0b10' : '#888', 
      position: 'absolute', top: '2px', left: enabled ? '19px' : '2px',
      transition: 'left 0.2s cubic-bezier(0.4, 0.0, 0.2, 1)', 
    }} />
  </div>
);

export default function HomeView({ 
  inGameTime, 
  isVisionalActive, 
  visionalCountdown, 
  nextLootTime, 
  lootCountdown,
  notifyLoot,      
  setNotifyLoot,   
  notifyVis,       
  setNotifyVis,
  nudgeGameTime,
  echoWarCountdown,
  isEchoWarActive,
  notifyEchoWar,
  setNotifyEchoWar // Added: prevents error when clicking Echo War toggle
}) {
  
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      
      {/* --- IN-GAME TIME --- */}
      <div style={{ ...cardStyle, borderLeft: `4px solid ${softBlue}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          <div>
            <h3 style={{ margin: '0 0 10px 0', color: '#888', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>Current In-Game Time</h3>
            <p style={{ margin: '0', fontSize: '36px', color: softBlue, fontWeight: 'bold' }}>{inGameTime}</p>
          </div>

          {/* --- QUICK SYNC CALIBRATION BUTTONS --- */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
            <span style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>
              Sync Calibrate
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => nudgeGameTime && nudgeGameTime(-1)}
                title="Subtract 1 Minute (-)"
                style={{ backgroundColor: '#0b0b10', color: '#888', border: '1px solid #2a2a35', borderRadius: '6px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', transition: 'all 0.2s' }}
                onMouseEnter={(e) => { e.target.style.borderColor = softBlue; e.target.style.color = softBlue; }}
                onMouseLeave={(e) => { e.target.style.borderColor = '#2a2a35'; e.target.style.color = '#888'; }}
              >
                -
              </button>
              <button 
                onClick={() => nudgeGameTime && nudgeGameTime(1)}
                title="Add 1 Minute (+)"
                style={{ backgroundColor: '#0b0b10', color: '#888', border: '1px solid #2a2a35', borderRadius: '6px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', transition: 'all 0.2s' }}
                onMouseEnter={(e) => { e.target.style.borderColor = softBlue; e.target.style.color = softBlue; }}
                onMouseLeave={(e) => { e.target.style.borderColor = '#2a2a35'; e.target.style.color = '#888'; }}
              >
                +
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* --- VISIONAL TIMER --- */}
      <div style={{ ...cardStyle, borderLeft: `4px solid ${isVisionalActive ? softBlue : softRed}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: '0', color: '#e0e0e0', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🎡 Visional Timer
          </h3>

          {/* DISABLED - ALWAYS ACTIVE: Original Notification Toggle
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#0b0b10', padding: '6px 10px', borderRadius: '6px', border: '1px solid #2a2a35' }}>
            <span style={{ fontSize: '12px', color: notifyVis ? softBlue : '#888', fontWeight: 'bold' }}>
              {notifyVis ? 'ALERTS ON' : 'ALERTS OFF'}
            </span>
            <CompactToggle 
              enabled={notifyVis} 
              onToggle={() => setNotifyVis(!notifyVis)} 
              tooltip="Toggle Visional Wheel Notifications"
            />
          </div>
          */}

          {/* NEW: Static 24/7 Badge */}
          <div style={{ backgroundColor: 'rgba(93, 188, 210, 0.12)', padding: '5px 10px', borderRadius: '6px', border: `1px solid ${softBlue}` }}>
            <span style={{ fontSize: '11px', color: softBlue, fontWeight: 'bold', letterSpacing: '0.5px' }}>
              24/7 ACTIVE
            </span>
          </div>
        </div>

        {/* DISABLED - ALWAYS ACTIVE: Original Countdown Row
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '15px', backgroundColor: '#0b0b10', padding: '12px', borderRadius: '6px', border: '1px solid #2a2a35' }}>
          <p style={{ margin: '0' }}>Status: <span style={{ color: isVisionalActive ? softBlue : softRed, fontWeight: 'bold' }}>{isVisionalActive ? 'Running' : 'Waiting'}</span></p>
          <p style={{ margin: '0' }}>{isVisionalActive ? 'Ends in:' : 'Starts in:'} <span style={{ color: '#fff', fontWeight: 'bold', marginLeft: '6px' }}>{visionalCountdown}</span></p>
        </div>
        */}

        {/* NEW: Always Active Status Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '15px', backgroundColor: '#0b0b10', padding: '12px', borderRadius: '6px', border: '1px solid #2a2a35' }}>
          <p style={{ margin: '0' }}>Status: <span style={{ color: softBlue, fontWeight: 'bold' }}>Active</span></p>
          <p style={{ margin: '0' }}>Schedule: <span style={{ color: '#fff', fontWeight: 'bold', marginLeft: '6px' }}>{visionalCountdown}</span></p>
        </div>
      </div>

      {/* --- ECHO WAR TIMER --- */}
      <div style={{ ...cardStyle, borderLeft: `4px solid ${isEchoWarActive ? softBlue : softRed}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: '0', color: '#e0e0e0', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🔫 Echo War Timer
          </h3>
          
          {/* Notification Toggle Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#0b0b10', padding: '6px 10px', borderRadius: '6px', border: '1px solid #2a2a35' }}>
            <span style={{ fontSize: '12px', color: notifyEchoWar ? softBlue : '#888', fontWeight: 'bold' }}>
              {notifyEchoWar ? 'ALERTS ON' : 'ALERTS OFF'}
            </span>
            <CompactToggle 
              enabled={notifyEchoWar} 
              onToggle={() => setNotifyEchoWar(!notifyEchoWar)} 
              tooltip="Toggle Echo War Notifications"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '15px', backgroundColor: '#0b0b10', padding: '12px', borderRadius: '6px', border: '1px solid #2a2a35' }}>
          <p style={{ margin: '0' }}>Status: <span style={{ color: isEchoWarActive ? softBlue : softRed, fontWeight: 'bold' }}>{isEchoWarActive ? 'Running' : 'Waiting'}</span></p>
          <p style={{ margin: '0' }}>{isEchoWarActive ? 'Ends in:' : 'Starts in:'} <span style={{ color: '#fff', fontWeight: 'bold', marginLeft: '6px' }}>{echoWarCountdown}</span></p>
        </div>
      </div>

      {/* --- LOOT RESETS --- */}
      <div style={{ ...cardStyle, borderLeft: `4px solid ${softBlue}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: '0', color: '#e0e0e0', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📦 Loot Reset Timer
          </h3>
          
          {/* Notification Toggle Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#0b0b10', padding: '6px 10px', borderRadius: '6px', border: '1px solid #2a2a35' }}>
            <span style={{ fontSize: '12px', color: notifyLoot ? softBlue : '#888', fontWeight: 'bold' }}>
              {notifyLoot ? 'ALERTS ON' : 'ALERTS OFF'}
            </span>
            <CompactToggle 
              enabled={notifyLoot} 
              onToggle={() => setNotifyLoot(!notifyLoot)} 
              tooltip="Toggle Loot Reset Notifications"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#aaa', fontSize: '15px', backgroundColor: '#0b0b10', padding: '12px', borderRadius: '6px', border: '1px solid #2a2a35' }}>
          <p style={{ margin: '0' }}>Next Reset: <span style={{ color: softBlue, fontWeight: 'bold' }}>{nextLootTime}</span></p>
          <p style={{ margin: '0' }}>Resets in: <span style={{ color: '#fff', fontWeight: 'bold', marginLeft: '6px' }}>{lootCountdown}</span></p>
        </div>
      </div>

    </div>
  );
}