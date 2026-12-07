import React, { useState, useEffect, useRef } from 'react';

// 1. IMPORT ALL SOUNDS DIRECTLY
import tuturuFile from '../assets/sounds/tuturu.mp3';
import sound1File from '../assets/sounds/sound_1.mp3';
import sound2File from '../assets/sounds/sound_2.mp3';
import sound3File from '../assets/sounds/sound_3.mp3';
import sound4File from '../assets/sounds/sound_4.mp3';
import sound5File from '../assets/sounds/sound_5.mp3';
import sound6File from '../assets/sounds/sound_6.mp3';

// 2. CREATE THE SOUND MAP
const SOUND_MAP = {
  'tuturu': tuturuFile,
  'sound_1': sound1File,
  'sound_2': sound2File,
  'sound_3': sound3File,
  'sound_4': sound4File,
  'sound_5': sound5File,
  'sound_6': sound6File
};

const softBlue = '#5dbcd2';
const softRed = '#e06c75';
const cardBg = '#111118';
const deepBg = '#0b0b10';
const borderColor = '#2a2a35';

const SOUND_OPTIONS = [
  { id: 'tuturu', name: 'Tuturu (Default)' },
  { id: 'sound_1', name: 'Sound 1' },
  { id: 'sound_2', name: 'Sound 2' },
  { id: 'sound_3', name: 'Sound 3' },
  { id: 'sound_4', name: 'Sound 4' },
  { id: 'sound_5', name: 'Sound 5' },
  { id: 'sound_6', name: 'Sound 6' }
];

const CustomSoundSelect = ({ value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.id === value) || options[0];

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '12px 14px',
          borderRadius: '8px',
          border: `1px solid ${isOpen ? softBlue : borderColor}`,
          backgroundColor: deepBg,
          color: '#fff',
          fontSize: '14px',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'all 0.2s ease',
          boxShadow: isOpen ? '0 0 0 2px rgba(93, 188, 210, 0.15)' : 'none',
          userSelect: 'none'
        }}
      >
        <span>{selectedOption.name}</span>
        <span style={{ fontSize: '10px', color: '#888', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>▼</span>
      </div>

      {isOpen && (
        <div
          className="custom-dropdown-scroll"
          style={{
            position: 'absolute', top: 'calc(100% + 8px)', left: 0, width: '100%', maxHeight: '200px', overflowY: 'auto',
            backgroundColor: cardBg, border: `1px solid ${borderColor}`, borderRadius: '8px', zIndex: 100, boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
          }}
        >
          {options.map((opt) => (
            <div
              key={opt.id}
              onClick={() => { onChange(opt.id); setIsOpen(false); }}
              onMouseEnter={(e) => { e.target.style.backgroundColor = '#1a1a24'; e.target.style.color = softBlue; }}
              onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = opt.id === value ? softBlue : '#fff'; }}
              style={{
                padding: '12px 14px', color: opt.id === value ? softBlue : '#fff', fontWeight: opt.id === value ? 'bold' : 'normal',
                backgroundColor: opt.id === value ? 'rgba(93, 188, 210, 0.1)' : 'transparent', cursor: 'pointer', transition: 'background-color 0.1s, color 0.1s'
              }}
            >
              {opt.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SettingsView = () => {
  const [volume, setVolume] = useState(() => {
    const savedVol = localStorage.getItem('armory_alarm_volume');
    return savedVol !== null ? parseFloat(savedVol) : 0.8;
  });

  const [selectedSound, setSelectedSound] = useState(() => {
    return localStorage.getItem('armory_alarm_sound') || 'tuturu';
  });

  const [minimizeTray, setMinimizeTray] = useState(() => {
    return localStorage.getItem('armory_minimize_tray') !== 'false';
  });
  
  const [runStartup, setRunStartup] = useState(() => {
    return localStorage.getItem('armory_run_startup') === 'true';
  });

  // --- DUAL MASTER SWITCHES ---
  const [enableAudio, setEnableAudio] = useState(() => {
    return localStorage.getItem('armory_global_enable_audio') !== 'false'; // Defaults to true
  });
  
  const [enableToasts, setEnableToasts] = useState(() => {
    return localStorage.getItem('armory_global_enable_toasts') !== 'false'; // Defaults to true
  });

  useEffect(() => { localStorage.setItem('armory_alarm_volume', volume); }, [volume]);
  useEffect(() => { localStorage.setItem('armory_alarm_sound', selectedSound); }, [selectedSound]);
  
  // Save Master Switches
  useEffect(() => { localStorage.setItem('armory_global_enable_audio', enableAudio); }, [enableAudio]);
  useEffect(() => { localStorage.setItem('armory_global_enable_toasts', enableToasts); }, [enableToasts]);

  const testSound = () => {
    try {
      const audioPath = SOUND_MAP[selectedSound] || SOUND_MAP['tuturu'];
      const audio = new Audio(audioPath);
      audio.volume = volume;
      audio.play().catch(err => console.error("Audio playback error:", err));
    } catch (err) {
      console.error('Audio playback failed:', err);
    }
  };

  const testNotification = () => {
    // Obey Master Switches
    if (enableAudio) {
      testSound(); 
    }
    
    if (enableToasts && window.api && window.api.sendNotification) {
      window.api.sendNotification('Windows Notifications', 'are working!');
    }
  };

  const handleTrayChange = (e) => {
    const val = e.target.checked;
    setMinimizeTray(val);
    localStorage.setItem('armory_minimize_tray', val);
    if (window.api && window.api.setTrayBehavior) window.api.setTrayBehavior(val);
  };

  const handleStartupChange = (e) => {
    const val = e.target.checked;
    setRunStartup(val);
    localStorage.setItem('armory_run_startup', val);
    if (window.api && window.api.setStartupBehavior) window.api.setStartupBehavior(val);
  };

  const handleFactoryReset = () => {
    if (window.confirm("⚠️ Are you sure you want to factory reset the app?\n\nAll saved alarms, timers, and settings will be permanently deleted. This cannot be undone.")) {
      localStorage.clear();
      if (window.api && window.api.factoryReset) {
        window.api.factoryReset();
      } else {
        window.location.reload();
      }
    }
  };

  return (
    <div style={{ padding: '25px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.3s ease', paddingBottom: '40px' }}>
      
      <style>
        {`
          .switch { position: relative; display: inline-block; width: 44px; height: 24px; flex-shrink: 0; }
          .switch input { opacity: 0; width: 0; height: 0; }
          .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: ${deepBg}; transition: .2s; border-radius: 24px; border: 1px solid ${borderColor}; }
          .slider:before { position: absolute; content: ""; height: 14px; width: 14px; left: 4px; bottom: 4px; background-color: #888; transition: .2s; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.3); }
          input:checked + .slider { background-color: ${softBlue}; border-color: ${softBlue}; }
          input:checked + .slider:before { transform: translateX(20px); background-color: ${deepBg}; }
          
          .custom-dropdown-scroll::-webkit-scrollbar { width: 6px; }
          .custom-dropdown-scroll::-webkit-scrollbar-track { background: ${cardBg}; border-radius: 8px; }
          .custom-dropdown-scroll::-webkit-scrollbar-thumb { background: #2a2a35; border-radius: 8px; }
          .custom-dropdown-scroll::-webkit-scrollbar-thumb:hover { background: ${softBlue}; }
        `}
      </style>

      {/* PREMIUM SHARED HEADER (Fixed gap identical to Scheduler/Tools) */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, color: softBlue, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', flex: 1, lineHeight: '1.2' }}>
            <span style={{ fontSize: '24px' }}>⚙️</span> Settings
          </h2>
        </div>
        <p style={{ color: '#aaa', margin: 0 }}>
          Configure app notifications, alarm audio, and background behavior.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
        
        {/* SYSTEM BEHAVIOR CARD */}
        <div style={{ backgroundColor: cardBg, padding: '24px', borderRadius: '12px', border: `1px solid ${borderColor}` }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#fff', fontSize: '18px' }}>💻 System Behavior</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>Close Window to System Tray</div>
                <div style={{ fontSize: '13px', color: '#888' }}>Keep alarms active in the background when clicking 'X'.</div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={minimizeTray} onChange={handleTrayChange} />
                <span className="slider"></span>
              </label>
            </div>

            <div style={{ height: '1px', backgroundColor: borderColor }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>Run on Startup</div>
                <div style={{ fontSize: '13px', color: '#888' }}>Automatically launch OH Assistant silently in the tray when Windows boots.</div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={runStartup} onChange={handleStartupChange} />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* ALERTS & NOTIFICATIONS CARD */}
        <div style={{ backgroundColor: cardBg, padding: '24px', borderRadius: '12px', border: `1px solid ${borderColor}` }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#fff', fontSize: '18px' }}>🔔 Alerts & Notifications</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* MASTER SWITCH: AUDIO */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>Play Alarm Audio</div>
                <div style={{ fontSize: '13px', color: '#888' }}>Allow the app to play MP3 sounds when a timer or alarm finishes.</div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={enableAudio} onChange={(e) => setEnableAudio(e.target.checked)} />
                <span className="slider"></span>
              </label>
            </div>

            <div style={{ height: '1px', backgroundColor: borderColor }}></div>

            {/* MASTER SWITCH: TOASTS */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>Show Windows Pop-ups</div>
                <div style={{ fontSize: '13px', color: '#888' }}>Allow the app to send slide-in Windows OS notifications.</div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={enableToasts} onChange={(e) => setEnableToasts(e.target.checked)} />
                <span className="slider"></span>
              </label>
            </div>

            <div style={{ height: '1px', backgroundColor: borderColor }}></div>

            <div>
              <p style={{ fontSize: '14px', color: '#888', margin: '0 0 15px 0' }}>
                Test your current configuration to verify behavior.
              </p>
              <button
                onClick={testNotification}
                style={{
                  padding: '10px 18px', backgroundColor: deepBg, color: '#fff', border: `1px solid ${borderColor}`,
                  borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => { e.target.style.backgroundColor = '#1a1a24'; e.target.style.borderColor = softBlue; e.target.style.color = softBlue; }}
                onMouseLeave={(e) => { e.target.style.backgroundColor = deepBg; e.target.style.borderColor = borderColor; e.target.style.color = '#fff'; }}
              >
                📩 Send Test Alert
              </button>
            </div>
          </div>
        </div>

        {/* AUDIO SETTINGS CARD */}
        <div style={{ backgroundColor: cardBg, padding: '24px', borderRadius: '12px', border: `1px solid ${borderColor}` }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#fff', fontSize: '18px' }}>🔊 Sound Configuration</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', opacity: enableAudio ? 1 : 0.4, pointerEvents: enableAudio ? 'auto' : 'none', transition: 'opacity 0.2s' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', color: '#aaa', marginBottom: '8px' }}>Alarm Sound</label>
              <CustomSoundSelect value={selectedSound} options={SOUND_OPTIONS} onChange={setSelectedSound} />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontSize: '14px', color: '#aaa' }}>Alarm Volume</label>
                <span style={{ fontWeight: 'bold', color: softBlue }}>{Math.round(volume * 100)}%</span>
              </div>
              <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} style={{ width: '100%', accentColor: softBlue, cursor: 'pointer' }} />
            </div>
          </div>
        </div>

        {/* ABOUT CARD */}
        <div style={{ backgroundColor: cardBg, padding: '24px', borderRadius: '12px', border: `1px solid ${borderColor}` }}>
          <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#fff', fontSize: '18px' }}>ℹ️ About</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#aaa' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Application Version</span>
              <span style={{ color: softBlue, fontWeight: 'bold' }}>v1.1.0</span>
            </div>
          </div>
        </div>

        {/* DANGER ZONE (FACTORY RESET) CARD */}
        <div style={{ backgroundColor: 'rgba(224, 108, 117, 0.05)', padding: '24px', borderRadius: '12px', border: `1px solid ${softRed}` }}>
          <h3 style={{ marginTop: 0, marginBottom: '10px', color: softRed, fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>⚠️ Danger Zone</h3>
          <p style={{ fontSize: '14px', color: '#aaa', marginBottom: '15px' }}>
            Wipe all saved data, daily alarms, and system settings. This will completely return the app to its factory defaults.
          </p>
          <button
            onClick={handleFactoryReset}
            style={{ padding: '10px 18px', backgroundColor: 'transparent', color: softRed, border: `1px solid ${softRed}`, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' }}
            onMouseEnter={(e) => { e.target.style.backgroundColor = softRed; e.target.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = softRed; }}
          >
            🗑️ Factory Reset App
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;