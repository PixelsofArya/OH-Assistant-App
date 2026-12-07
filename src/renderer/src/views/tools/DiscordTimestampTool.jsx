import React, { useState, useEffect, useRef } from 'react';

// --- THEME STYLES ---
const softBlue = '#5dbcd2';
const softRed = '#e06c75';
const borderColor = '#2a2a35';
const cardBg = '#111118';
const deepBg = '#0b0b10';

// ==========================================
// --- CUSTOM PREMIUM TIME DROPDOWN ---
// ==========================================
const CustomTimeSelect = ({ value, options, onChange }) => {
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

// ==========================================
// --- CUSTOM PREMIUM DATE PICKER ---
// ==========================================
const CustomDateSelect = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Safely parse the incoming YYYY-MM-DD string
  const getInitialDate = () => {
    if (!value) return new Date();
    const [y, m, d] = value.split('-');
    return new Date(y, m - 1, d);
  };

  const [viewDate, setViewDate] = useState(getInitialDate());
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

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleSelectDay = (day) => {
    // Format to YYYY-MM-DD safely
    const y = viewDate.getFullYear();
    const m = String(viewDate.getMonth() + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onChange(`${y}-${m}-${d}`);
    setIsOpen(false);
  };

  const handleSetToday = (e) => {
    e.stopPropagation();
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    setViewDate(today);
    onChange(`${y}-${m}-${d}`);
    setIsOpen(false);
  };

  // Format display value as DD-MM-YYYY
  const displayValue = value ? value.split('-').reverse().join(' - ') : "Select Date";
  
  // Calendar Logic
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const startDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Make Monday = 0
  
  const days = Array(startDay).fill(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const selectedDateObj = getInitialDate();
  const isSelectedDate = (day) => {
    return selectedDateObj.getDate() === day && 
           selectedDateObj.getMonth() === month && 
           selectedDateObj.getFullYear() === year;
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '220px' }}>
      {/* Clickable Display Input */}
      <div
        onClick={() => { setIsOpen(!isOpen); setViewDate(getInitialDate()); }}
        style={{
          padding: '13px 16px',
          borderRadius: '8px',
          border: `1px solid ${isOpen ? softBlue : borderColor}`,
          backgroundColor: deepBg,
          color: '#fff',
          fontSize: '15px',
          cursor: 'pointer',
          width: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: isOpen ? '0 0 0 2px rgba(93, 188, 210, 0.15)' : 'none',
          transition: 'all 0.2s ease',
          userSelect: 'none',
          letterSpacing: '1px'
        }}
      >
        <span>{displayValue}</span>
        <span style={{ color: softBlue }}>📅</span>
      </div>

      {/* Calendar Popover */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          left: 0,
          width: '280px',
          backgroundColor: cardBg,
          border: `1px solid ${borderColor}`,
          borderRadius: '12px',
          zIndex: 100,
          boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
          padding: '15px',
          boxSizing: 'border-box',
          animation: 'fadeIn 0.15s ease-out'
        }}>
          {/* Calendar Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#fff' }}>
              {monthNames[month]} {year}
            </span>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button onClick={handlePrevMonth} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', padding: '5px', fontSize: '16px', transition: 'color 0.2s' }} onMouseEnter={e=>e.target.style.color=softBlue} onMouseLeave={e=>e.target.style.color='#aaa'}>↑</button>
              <button onClick={handleNextMonth} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', padding: '5px', fontSize: '16px', transition: 'color 0.2s' }} onMouseEnter={e=>e.target.style.color=softBlue} onMouseLeave={e=>e.target.style.color='#aaa'}>↓</button>
            </div>
          </div>

          {/* Days Header */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '10px', textAlign: 'center', color: '#888', fontSize: '12px', fontWeight: 'bold' }}>
            <div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div><div>Su</div>
          </div>

          {/* Days Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {days.map((day, idx) => (
              <div 
                key={idx} 
                onClick={() => day ? handleSelectDay(day) : null}
                style={{
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  color: day ? (isSelectedDate(day) ? deepBg : '#fff') : 'transparent',
                  backgroundColor: isSelectedDate(day) ? softBlue : 'transparent',
                  borderRadius: '6px',
                  cursor: day ? 'pointer' : 'default',
                  fontWeight: isSelectedDate(day) ? 'bold' : 'normal',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (day && !isSelectedDate(day)) {
                    e.target.style.backgroundColor = 'rgba(93, 188, 210, 0.15)';
                    e.target.style.color = softBlue;
                  }
                }}
                onMouseLeave={(e) => {
                  if (day && !isSelectedDate(day)) {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = '#fff';
                  }
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Today Button */}
          <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'space-between', borderTop: `1px dashed ${borderColor}`, paddingTop: '10px' }}>
            <div /> {/* Spacing */}
            <button 
              onClick={handleSetToday}
              style={{ background: 'transparent', border: 'none', color: softBlue, cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', transition: 'color 0.2s' }}
              onMouseEnter={e=>e.target.style.color='#fff'} 
              onMouseLeave={e=>e.target.style.color=softBlue}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// --- HELPERS ---
// ==========================================
const getRelativeTime = (targetDate) => {
  const now = new Date();
  const diffInSeconds = Math.round((targetDate - now) / 1000);
  const absDiff = Math.abs(diffInSeconds);
  
  const isFuture = diffInSeconds > 0;
  const suffix = isFuture ? 'in' : 'ago';
  const prefix = isFuture ? 'in ' : '';
  const postfix = isFuture ? '' : ' ago';

  if (absDiff < 60) return `${prefix}${absDiff} seconds${postfix}`;
  if (absDiff < 3600) return `${prefix}${Math.floor(absDiff / 60)} minutes${postfix}`;
  if (absDiff < 86400) return `${prefix}${Math.floor(absDiff / 3600)} hours${postfix}`;
  if (absDiff < 2592000) return `${prefix}${Math.floor(absDiff / 86400)} days${postfix}`;
  if (absDiff < 31536000) return `${prefix}${Math.floor(absDiff / 2592000)} months${postfix}`;
  return `${prefix}${Math.floor(absDiff / 31536000)} years${postfix}`;
};

// ==========================================
// --- MAIN COMPONENT ---
// ==========================================
export default function DiscordTimestampTool() {
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Split state so we can control Date, Hour, and Minute separately
  const [dateString, setDateString] = useState(() => {
    const d = new Date();
    const local = new Date(d.getTime() - (d.getTimezoneOffset() * 60000));
    return local.toISOString().split('T')[0]; 
  });
  
  const [hour, setHour] = useState(() => new Date().getHours().toString().padStart(2, '0'));
  const [minute, setMinute] = useState(() => new Date().getMinutes().toString().padStart(2, '0'));

  const hoursList = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutesList = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Combine our split states back into a valid JS Date object
  let selectedDate = new Date(`${dateString}T${hour}:${minute}:00`);
  if (isNaN(selectedDate.getTime())) selectedDate = new Date(); // Fallback if invalid

  const unixTimestamp = Math.floor(selectedDate.getTime() / 1000);

  // Exact Discord formatting rules (forced 24-hour clock formatting)
  const formatRows = [
    {
      style: "Default",
      flag: "", 
      getPreview: (date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) + ' ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
    },
    {
      style: "Short Time",
      flag: ":t",
      getPreview: (date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
    },
    {
      style: "Long Time",
      flag: ":T",
      getPreview: (date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
    },
    {
      style: "Short Date",
      flag: ":d",
      getPreview: (date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
    },
    {
      style: "Long Date",
      flag: ":D",
      getPreview: (date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
    },
    {
      style: "Short Date/Time",
      flag: ":f",
      getPreview: (date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) + ' ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
    },
    {
      style: "Long Date/Time",
      flag: ":F",
      getPreview: (date) => date.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) + ' ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
    },
    {
      style: "Relative Time",
      flag: ":R",
      getPreview: (date) => getRelativeTime(date)
    }
  ];

  return (
    <div style={{ padding: '0px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.3s ease' }}>
      
      {/* Premium Dark Scrollbar for Dropdowns */}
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

      {/* TOOL CONTAINER */}
      <div style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}`, borderRadius: '12px', padding: '25px' }}>
        
        {/* CUSTOM SPLIT INPUT SECTION */}
        <div style={{ marginBottom: '30px', display: 'flex', flexWrap: 'wrap', gap: '25px', alignItems: 'flex-end' }}>
          
          {/* Custom Date Picker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', color: '#888', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</label>
            <CustomDateSelect value={dateString} onChange={setDateString} />
          </div>

          {/* Custom Time Selectors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', color: '#888', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Time (Local)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CustomTimeSelect value={hour} options={hoursList} onChange={setHour} />
              <span style={{ color: '#888', fontWeight: 'bold', fontSize: '20px' }}>:</span>
              <CustomTimeSelect value={minute} options={minutesList} onChange={setMinute} />
            </div>
          </div>

        </div>

        {/* RESULTS TABLE */}
        <div style={{ borderRadius: '8px', border: `1px solid ${borderColor}`, overflow: 'hidden', backgroundColor: deepBg }}>
          
          {/* Table Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 2.5fr', backgroundColor: '#161620', borderBottom: `1px solid ${borderColor}`, padding: '12px 20px', fontWeight: 'bold', fontSize: '13px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <div>Style</div>
            <div>Discord Code</div>
            <div>Preview (24-Hour)</div>
          </div>

          {/* Table Body */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {formatRows.map((row, index) => {
              const codeToCopy = `<t:${unixTimestamp}${row.flag}>`;
              const isCopied = copiedIndex === index;

              return (
                <div 
                  key={index} 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1.5fr 2fr 2.5fr', 
                    alignItems: 'center',
                    padding: '15px 20px', 
                    borderBottom: index !== formatRows.length - 1 ? `1px dashed ${borderColor}` : 'none',
                    transition: 'background-color 0.2s',
                    backgroundColor: isCopied ? 'rgba(93, 188, 210, 0.05)' : 'transparent'
                  }}
                  onMouseEnter={(e) => { if (!isCopied) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)' }}
                  onMouseLeave={(e) => { if (!isCopied) e.currentTarget.style.backgroundColor = 'transparent' }}
                >
                  {/* Style Name */}
                  <div style={{ color: '#ccc', fontSize: '14px', fontWeight: 'bold' }}>
                    {row.style}
                  </div>

                  {/* Click to Copy Button */}
                  <div>
                    <button 
                      onClick={() => handleCopy(codeToCopy, index)}
                      style={{ 
                        backgroundColor: isCopied ? softBlue : cardBg, 
                        color: isCopied ? deepBg : softBlue, 
                        border: `1px solid ${isCopied ? softBlue : borderColor}`, 
                        padding: '8px 14px', 
                        borderRadius: '6px', 
                        fontSize: '13px',
                        fontFamily: 'Consolas, monospace',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 'fit-content',
                        fontWeight: 'bold',
                        letterSpacing: '0.5px'
                      }}
                      onMouseEnter={(e) => { 
                        if (!isCopied) {
                          e.currentTarget.style.borderColor = softBlue;
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(93, 188, 210, 0.2)';
                        }
                      }}
                      onMouseLeave={(e) => { 
                        if (!isCopied) {
                          e.currentTarget.style.borderColor = borderColor;
                          e.currentTarget.style.boxShadow = 'none';
                        }
                      }}
                      onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'}
                      onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      {isCopied ? '✓ Copied!' : codeToCopy}
                    </button>
                  </div>

                  {/* Preview generated in 24-hour style */}
                  <div style={{ color: '#fff', fontSize: '14px' }}>
                    {row.getPreview(selectedDate)}
                  </div>
                  
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}