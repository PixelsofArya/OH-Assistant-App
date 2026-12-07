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
const softGreen = '#98c379';
const cardBg = '#111118';
const deepBg = '#0b0b10';
const borderColor = '#2a2a35';

const containerStyle = { padding: '25px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.3s ease' };

// Formats a local Date object to YYYY-MM-DD
const toLocalDateStr = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Computes the exact next fire date (YYYY-MM-DD), applying the day gap immediately on new alarms
const computeNextFireDate = (timeStr, gap, lastFiredDate, now = new Date()) => {
  const [targetH, targetM] = timeStr.split(':').map(Number);

  if (lastFiredDate) {
    const [ly, lm, ld] = lastFiredDate.split('-').map(Number);
    const next = new Date(ly, lm - 1, ld + gap + 1, targetH, targetM, 0, 0);
    while (next <= now) {
      next.setDate(next.getDate() + gap + 1);
    }
    return toLocalDateStr(next);
  }

  // New alarm: next upcoming HH:MM + gap days
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    targetH,
    targetM,
    0,
    0
  );

  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }
  next.setDate(next.getDate() + gap);

  return toLocalDateStr(next);
};

// Calculates milliseconds remaining until the alarm's scheduled nextFireDate & time
const getTimeUntilNextTrigger = (alarm, now) => {
  const [targetH, targetM] = alarm.time.split(':').map(Number);
  const nextDateStr =
    alarm.nextFireDate ||
    computeNextFireDate(alarm.time, alarm.gap, alarm.lastFiredDate, now);

  const [ny, nm, nd] = nextDateStr.split('-').map(Number);
  const nextTrigger = new Date(ny, nm - 1, nd, targetH, targetM, 0, 0);

  while (nextTrigger <= now) {
    nextTrigger.setDate(nextTrigger.getDate() + alarm.gap + 1);
  }

  return nextTrigger - now;
};

const formatTimeLeft = (ms) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');

  if (d > 0) return `${d}d ${h}h ${m}m ${s}s`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
};

const CustomSelect = ({ value, options, onChange, width = '75px' }) => {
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

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '14px 16px',
          borderRadius: '8px',
          border: `1px solid ${isOpen ? softBlue : borderColor}`,
          backgroundColor: deepBg,
          color: '#fff',
          fontSize: '15px',
          cursor: 'pointer',
          width: width,
          boxSizing: 'border-box',
          textAlign: 'center',
          boxShadow: isOpen ? '0 0 0 2px rgba(93, 188, 210, 0.15)' : 'none',
          transition: 'all 0.2s ease',
          userSelect: 'none'
        }}
      >
        {value}
      </div>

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
            border: `1px solid ${borderColor}`,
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


const SchedulerView = () => {
  const [alarms, setAlarms] = useState(() => {
    const savedAlarms = localStorage.getItem('armory_daily_alarms');
    if (!savedAlarms) return [];

    // Migrate any older saved alarms that don't have nextFireDate yet
    const now = new Date();
    return JSON.parse(savedAlarms).map((alarm) =>
      alarm.nextFireDate
        ? alarm
        : {
            ...alarm,
            nextFireDate: computeNextFireDate(alarm.time, alarm.gap, alarm.lastFiredDate, now)
          }
    );
  });

  const [now, setNow] = useState(() => new Date());
  const [newTask, setNewTask] = useState('');
  const [selectedHour, setSelectedHour] = useState('12');
  const [selectedMinute, setSelectedMinute] = useState('00');
  const [selectedGap, setSelectedGap] = useState('Everyday');

  const lastFiredMinute = useRef(null);
  const alarmsRef = useRef(alarms);

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
  const gapOptions = [
    'Everyday', '1 Day Gap', '2 Day Gap', '3 Day Gap', '4 Day Gap', '5 Day Gap', '6 Day Gap'
  ];

  // Sync alarms to local storage AND to our ref so the interval always has the latest data
  useEffect(() => {
    alarmsRef.current = alarms;
    localStorage.setItem('armory_daily_alarms', JSON.stringify(alarms));
  }, [alarms]);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentNow = new Date();
      setNow(currentNow); // Keep live countdown ticking every second

      const localTodayStr = toLocalDateStr(currentNow);
      const currentHourMin =
        currentNow.getHours().toString().padStart(2, '0') + ':' +
        currentNow.getMinutes().toString().padStart(2, '0');

      const currentMinuteKey = `${localTodayStr} ${currentHourMin}`;
      if (lastFiredMinute.current === currentMinuteKey) return;
      lastFiredMinute.current = currentMinuteKey;

      let stateChanged = false;

      const updatedAlarms = alarmsRef.current.map((alarm) => {
        const scheduledDate =
          alarm.nextFireDate ||
          computeNextFireDate(alarm.time, alarm.gap, alarm.lastFiredDate, currentNow);

        // 1. Trigger if today matches the scheduled fire date and HH:MM
        if (scheduledDate === localTodayStr && alarm.time === currentHourMin) {
          const enableAudio = localStorage.getItem('armory_global_enable_audio') !== 'false';
          const enableToasts = localStorage.getItem('armory_global_enable_toasts') !== 'false';

          if (enableAudio) {
            try {
              const savedVol = localStorage.getItem('armory_alarm_volume');
              const volume = savedVol !== null ? parseFloat(savedVol) : 0.8;

              const savedSoundId = localStorage.getItem('armory_alarm_sound') || 'tuturu';
              const audioPath = SOUND_MAP[savedSoundId] || SOUND_MAP['tuturu'];

              const audio = new Audio(audioPath);
              audio.volume = volume;
              audio.play();
            } catch (err) {
              console.error("Audio playback failed:", err);
            }
          }

          if (enableToasts && window.api && window.api.sendNotification) {
            window.api.sendNotification('⏰ ONCE HUMAN ALARM', `Time for: ${alarm.task}`);
          }

          const [ny, nm, nd] = scheduledDate.split('-').map(Number);
          const nextFireObj = new Date(ny, nm - 1, nd + alarm.gap + 1);

          stateChanged = true;
          return {
            ...alarm,
            lastFiredDate: localTodayStr,
            nextFireDate: toLocalDateStr(nextFireObj)
          };
        }

        // 2. If a scheduled fire time was missed while the app was closed, roll it forward cleanly
        const [sy, sm, sd] = scheduledDate.split('-').map(Number);
        const [th, tm] = alarm.time.split(':').map(Number);
        const scheduledEndOfMinute = new Date(sy, sm - 1, sd, th, tm, 59, 999);

        if (scheduledEndOfMinute < currentNow) {
          const rolledDate = new Date(sy, sm - 1, sd, th, tm, 0, 0);
          while (rolledDate <= currentNow) {
            rolledDate.setDate(rolledDate.getDate() + alarm.gap + 1);
          }
          stateChanged = true;
          return { ...alarm, nextFireDate: toLocalDateStr(rolledDate) };
        }

        return alarm;
      });

      if (stateChanged) {
        setAlarms(updatedAlarms);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleAddAlarm = (e) => {
    e.preventDefault();
    if (!newTask) return;

    const formattedTime = `${selectedHour}:${selectedMinute}`;
    const gapValue = selectedGap === 'Everyday' ? 0 : parseInt(selectedGap.split(' ')[0], 10);
    const nextFireDate = computeNextFireDate(formattedTime, gapValue, null, new Date());

    const newAlarmObj = {
      id: Date.now().toString(),
      task: newTask,
      time: formattedTime,
      gap: gapValue,
      lastFiredDate: null,
      nextFireDate
    };

    setAlarms([...alarms, newAlarmObj]);
    setNewTask('');
  };

  const deleteAlarm = (idToRemove) => {
    setAlarms(alarms.filter(alarm => alarm.id !== idToRemove));
  };

  return (
    <div style={containerStyle}>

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
            background: ${borderColor};
            border-radius: 8px;
          }
          .custom-dropdown-scroll::-webkit-scrollbar-thumb:hover {
            background: ${softBlue};
          }

          .add-alarm-btn {
            padding: 0 24px;
            background-color: ${softBlue};
            color: ${deepBg};
            border: none;
            border-radius: 8px;
            font-weight: bold;
            font-size: 15px;
            cursor: pointer;
            height: 50px;
            transition: transform 0.1s, background-color 0.2s, box-shadow 0.2s;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .add-alarm-btn:hover:not(:disabled) {
            background-color: #4ca6b8;
            box-shadow: 0 4px 12px rgba(93, 188, 210, 0.3);
          }
          .add-alarm-btn:active:not(:disabled) {
            transform: scale(0.96);
          }
          .add-alarm-btn:disabled {
            background-color: ${borderColor};
            color: #888;
            cursor: not-allowed;
            box-shadow: none;
          }
        `}
      </style>

      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, color: softBlue, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', flex: 1, lineHeight: '1.2' }}>
            <span style={{ fontSize: '24px' }}>⏰</span> Daily Scheduler
          </h2>
        </div>
        <p style={{ color: '#aaa', margin: 0 }}>
          Set alarms with specific gap intervals. (Adjust notification alerts in the Settings tab).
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
          border: `1px solid ${borderColor}`,
          flexWrap: 'wrap'
        }}
      >
        <div style={{ flex: '2', minWidth: '200px' }}>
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
              border: `1px solid ${borderColor}`,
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
              e.target.style.borderColor = borderColor;
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ display: 'block', marginBottom: '10px', fontSize: '12px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>
            Repeat
          </label>
          <CustomSelect
            value={selectedGap}
            options={gapOptions}
            onChange={setSelectedGap}
            width="135px"
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ display: 'block', marginBottom: '10px', fontSize: '12px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>
            Time
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomSelect
              value={selectedHour}
              options={hours}
              onChange={setSelectedHour}
              width="75px"
            />
            <span style={{ color: '#888', fontWeight: 'bold', fontSize: '20px' }}>:</span>
            <CustomSelect
              value={selectedMinute}
              options={minutes}
              onChange={setSelectedMinute}
              width="75px"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!newTask}
          className="add-alarm-btn"
        >
          + Add Alarm
        </button>
      </form>

      <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '24px', border: `1px solid ${borderColor}` }}>
        <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#fff', fontSize: '18px' }}>Active Alarms</h3>

        {alarms.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', backgroundColor: deepBg, borderRadius: '8px', border: `1px dashed ${borderColor}` }}>
            <p style={{ color: '#555', fontStyle: 'italic', margin: 0 }}>No daily alarms set.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {alarms.map(alarm => {
              const timeLeftStr = formatTimeLeft(getTimeUntilNextTrigger(alarm, now));

              return (
                <div
                  key={alarm.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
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
                    <div style={{ color: '#888', fontSize: '13px', marginTop: '6px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                      <span>
                        Triggers <span style={{ color: '#fff', fontWeight: 'bold' }}>{alarm.gap === 0 ? 'Everyday' : `Every ${alarm.gap + 1} Days`}</span> at <span style={{ color: softBlue, fontWeight: 'bold' }}>{alarm.time}</span>
                      </span>
                      <span style={{ color: '#555' }}>·</span>
                      <span>
                        Next in{' '}
                        <span style={{ color: softGreen, fontWeight: 'bold', fontVariantNumeric: 'tabular-nums' }}>
                          {timeLeftStr}
                        </span>
                      </span>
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
                      transition: 'all 0.2s ease',
                      flexShrink: 0
                    }}
                    onMouseEnter={(e) => { e.target.style.backgroundColor = softRed; e.target.style.color = '#fff'; }}
                    onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = softRed; }}
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SchedulerView;