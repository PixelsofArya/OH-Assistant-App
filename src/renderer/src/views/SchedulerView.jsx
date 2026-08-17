import React, { useState, useEffect, useRef } from 'react';

// 1. IMPORT ALL AUDIO FILES DIRECTLY 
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

// --- CUSTOM PREMIUM DROPDOWN COMPONENT ---
const CustomTimeSelect = ({ value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Close the dropdown if the user clicks anywhere else on the screen
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      {/* The main clickable box */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '14px 16px',
          borderRadius: '8px',
          border: `1px solid ${isOpen ? softBlue : '#2a2a35'}`,
          backgroundColor: deepBg,
          color: '#fff',
          fontSize: '15px',
          cursor: 'pointer',
          width: '75px',
          boxSizing: 'border-box',
          textAlign: 'center',
          boxShadow: isOpen ? '0 0 0 2px rgba(93, 188, 210, 0.15)' : 'none',
          transition: 'all 0.2s ease',
          userSelect: 'none'
        }}
      >
        {value}
      </div>

      {/* The dropdown list menu */}
      {isOpen && (
        <div
          className="custom-dropdown-scroll"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            width: '100%',
            maxHeight: '220px',
            overflowY: 'auto',
            backgroundColor: cardBg,
            border: '1px solid #2a2a35',
            borderRadius: '8px',
            zIndex: 100,
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
          }}
        >
          {options.map((opt) => (
            <div
              key={opt}
              onClick={() => {
                onChange(opt);
                setIsOpen(false);
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#1a1a24';
                e.target.style.color = softBlue;
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = opt === value ? softBlue : '#fff';
              }}
              style={{
                padding: '12px 0',
                textAlign: 'center',
                color: opt === value ? softBlue : '#fff',
                fontWeight: opt === value ? 'bold' : 'normal',
                backgroundColor: opt === value ? 'rgba(93, 188, 210, 0.1)' : 'transparent',
                cursor: 'pointer',
                transition: 'background-color 0.1s, color 0.1s'
              }}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


// --- MAIN SCHEDULER COMPONENT ---
const SchedulerView = () => {
  const [alarms, setAlarms] = useState(() => {
    const savedAlarms = localStorage.getItem('armory_daily_alarms');
    return savedAlarms ? JSON.parse(savedAlarms) : [];
  });

  const [newTask, setNewTask] = useState('');

  const [selectedHour, setSelectedHour] = useState('12');
  const [selectedMinute, setSelectedMinute] = useState('00');

  const lastFiredMinute = useRef(null);

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  useEffect(() => {
    localStorage.setItem('armory_daily_alarms', JSON.stringify(alarms));
  }, [alarms]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHourMin =
        now.getHours().toString().padStart(2, '0') + ':' +
        now.getMinutes().toString().padStart(2, '0');

      // If we have already processed this exact minute, skip it to prevent spam
      if (lastFiredMinute.current === currentHourMin) return;

      alarms.forEach(alarm => {
        if (alarm.time === currentHourMin) {
          try {
            const savedVol = localStorage.getItem('armory_alarm_volume');
            const volume = savedVol !== null ? parseFloat(savedVol) : 0.8;

            // 3. USE THE SOUND MAP HERE INSTEAD OF THE BROKEN FILE PATH
            const savedSoundId = localStorage.getItem('armory_alarm_sound') || 'tuturu';
            const audioPath = SOUND_MAP[savedSoundId] || SOUND_MAP['tuturu'];
            
            const audio = new Audio(audioPath);
            audio.volume = volume;
            audio.play();
          } catch (err) {
            console.error("Audio playback failed:", err);
          }

          if (window.api && window.api.sendNotification) {
            window.api.sendNotification('⏰ ONCE HUMAN ALARM', `Time for: ${alarm.task}`);
          }
        }
      });

      // We update the lock every single minute, regardless of whether an alarm fired or not.
      // This ensures that at 14:31, the lock updates to 14:31, freeing up 14:30 for tomorrow!
      lastFiredMinute.current = currentHourMin;

    }, 1000);

    return () => clearInterval(interval);
  }, [alarms]);

  const handleAddAlarm = (e) => {
    e.preventDefault();
    if (!newTask) return;

    const formattedTime = `${selectedHour}:${selectedMinute}`;

    const newAlarmObj = {
      id: Date.now().toString(),
      task: newTask,
      time: formattedTime
    };

    setAlarms([...alarms, newAlarmObj]);
    setNewTask('');
  };

  const deleteAlarm = (idToRemove) => {
    setAlarms(alarms.filter(alarm => alarm.id !== idToRemove));
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', color: '#e0e0e0' }}>

      {/* Custom CSS to make the dropdown scrollbars look premium and dark */}
      <style>
        {`
          .custom-dropdown-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .custom-dropdown-scroll::-webkit-scrollbar-track {
            background: ${cardBg};
            border-radius: 8px;
          }
          .custom-dropdown-scroll::-webkit-scrollbar-thumb {
            background: #2a2a35;
            border-radius: 8px;
          }
          .custom-dropdown-scroll::-webkit-scrollbar-thumb:hover {
            background: ${softBlue};
          }
        `}
      </style>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: softBlue, borderBottom: '1px solid #2a2a35', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>⏰</span> Daily Scheduler
        </h2>
        <p style={{ color: '#aaa', marginTop: '10px' }}>
          Set daily alarms. These will play a sound and trigger a background Windows notification daily.
        </p>
      </div>

      <form
        onSubmit={handleAddAlarm}
        style={{
          backgroundColor: cardBg,
          padding: '24px',
          borderRadius: '12px',
          display: 'flex',
          gap: '20px',
          alignItems: 'flex-end',
          marginBottom: '40px',
          border: '1px solid #2a2a35'
        }}
      >
        <div style={{ flex: '2', minWidth: 0 }}>
          <label style={{ display: 'block', marginBottom: '10px', fontSize: '12px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>
            Task / Route Name
          </label>
          <input
            type="text"
            placeholder="e.g., Securement Silo Theta"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '14px 16px',
              borderRadius: '8px',
              border: '1px solid #2a2a35',
              backgroundColor: deepBg,
              color: '#fff',
              fontSize: '15px',
              outline: 'none',
              transition: 'border-color 0.2s, box-shadow 0.2s'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = softBlue;
              e.target.style.boxShadow = '0 0 0 2px rgba(93, 188, 210, 0.15)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#2a2a35';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* CUSTOM TIME PICKER USING OUR NEW REACT COMPONENT */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ display: 'block', marginBottom: '10px', fontSize: '12px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>
            Time (Daily)
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

            <CustomTimeSelect
              value={selectedHour}
              options={hours}
              onChange={setSelectedHour}
            />

            <span style={{ color: '#888', fontWeight: 'bold', fontSize: '20px' }}>:</span>

            <CustomTimeSelect
              value={selectedMinute}
              options={minutes}
              onChange={setSelectedMinute}
            />

          </div>
        </div>

        <button
          type="submit"
          disabled={!newTask}
          style={{
            padding: '0 24px',
            backgroundColor: newTask ? softBlue : '#2a2a35',
            color: newTask ? deepBg : '#888',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '15px',
            cursor: newTask ? 'pointer' : 'not-allowed',
            height: '50px',
            transition: 'transform 0.1s, background-color 0.2s, box-shadow 0.2s',
            whiteSpace: 'nowrap',
            flexShrink: 0
          }}
          onMouseEnter={(e) => {
            if (newTask) {
              e.target.style.backgroundColor = '#4ca6b8'; // Slightly darker blue on hover
              e.target.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.3)';
            }
          }}
          onMouseLeave={(e) => {
            if (newTask) {
              e.target.style.backgroundColor = softBlue;
              e.target.style.boxShadow = 'none';
            }
          }}
          onMouseDown={(e) => newTask && (e.target.style.transform = 'scale(0.96)')}
          onMouseUp={(e) => newTask && (e.target.style.transform = 'scale(1)')}
        >
          + Add Alarm
        </button>
      </form>

      <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '24px', border: '1px solid #2a2a35' }}>
        <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#fff', fontSize: '18px' }}>Active Alarms</h3>

        {alarms.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', backgroundColor: deepBg, borderRadius: '8px', border: '1px dashed #2a2a35' }}>
            <p style={{ color: '#555', fontStyle: 'italic', margin: 0 }}>No daily alarms set.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {alarms.map(alarm => (
              <div
                key={alarm.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: deepBg,
                  padding: '16px 20px',
                  borderRadius: '8px',
                  borderLeft: `4px solid ${softBlue}`,
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1a1a24'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = deepBg}
              >
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#fff' }}>{alarm.task}</div>
                  <div style={{ color: '#888', fontSize: '13px', marginTop: '6px' }}>
                    Triggers daily at <span style={{ color: softBlue, fontWeight: 'bold' }}>{alarm.time}</span>
                  </div>
                </div>
                <button
                  onClick={() => deleteAlarm(alarm.id)}
                  style={{
                    backgroundColor: 'transparent',
                    color: softRed,
                    border: `1px solid ${softRed}`,
                    padding: '8px 16px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => { e.target.style.backgroundColor = softRed; e.target.style.color = '#fff'; }}
                  onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = softRed; }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SchedulerView;