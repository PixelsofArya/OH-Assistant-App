import { useState } from 'react';

const softBlue = '#5dbcd2';
const softRed = '#e06c75';
const cardBg = '#111118';
const deepBg = '#0b0b10';
const borderColor = '#2a2a35';

const cardStyle = { backgroundColor: cardBg, padding: '20px', borderRadius: '8px', border: `1px solid ${borderColor}` };

// Expanded premade color palette
const PREMADE_COLORS = [
  '#FFFFFF', // White
  '#33FF33', // Green
  '#3399FF', // Blue
  '#CC33FF', // Purple
  '#FFCC00', // Gold/Yellow
  '#FF3333', // Red
  '#33FFFF', // Cyan
  '#FF99BB'  // Pink
];

// Reusable Color Gem Component
const ColorGem = ({ color, tooltip, onClick, isActive }) => (
  <div 
    title={tooltip}
    onClick={onClick}
    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
    style={{ 
      width: '24px', height: '24px', borderRadius: '50%', backgroundColor: color, cursor: 'pointer',
      border: isActive ? `2px solid #fff` : '2px solid transparent',
      boxShadow: isActive ? `0 0 10px ${color}80` : 'inset 0px 2px 4px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.2)',
      transition: 'transform 0.1s ease, box-shadow 0.2s ease',
      flexShrink: 0
    }}
  />
);

export default function ColorTextTool() {
  const [mode, setMode] = useState("single");
  const [showCopied, setShowCopied] = useState(false);

  const [singleColor, setSingleColor] = useState("#FFFFFF");
  const [singleText, setSingleText] = useState("");
  const [sections, setSections] = useState([{ id: 1, color: "#FFFFFF", text: "" }]);

  /* Helpers */
  const encodeSingle = (text, color) => text ? `#c${color.replace("#", "")}${text}` : "";
  const encodeMulti = (arr) => arr.filter((s) => s.text).map((s) => `#c${s.color.replace("#", "")}${s.text}`).join("");

  const totalLengthSingle = (text) => encodeSingle(text, singleColor).length;
  const totalLengthMulti = (arr) => encodeMulti(arr).length;

  const activeLength = mode === "single" ? totalLengthSingle(singleText) : totalLengthMulti(sections);

  const triggerCopied = () => {
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2500); 
  };

  const copyText = async (text) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    triggerCopied();
  };

  const resetAll = () => {
    setSingleText("");
    setSingleColor("#FFFFFF");
    setSections([{ id: 1, color: "#FFFFFF", text: "" }]);
  };

  return (
    <div style={{ ...cardStyle, animation: 'fadeIn 0.3s ease' }}>
      
      {/* MODE TABS */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', backgroundColor: deepBg, padding: '5px', borderRadius: '8px', border: `1px solid ${borderColor}` }}>
        <button
          onClick={() => setMode("single")}
          style={{ flex: 1, padding: '8px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: mode === "single" ? borderColor : 'transparent', color: mode === "single" ? softBlue : '#aaa', transition: '0.2s' }}
        >
          Single Color
        </button>
        <button
          onClick={() => setMode("multi")}
          style={{ flex: 1, padding: '8px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: mode === "multi" ? borderColor : 'transparent', color: mode === "multi" ? softBlue : '#aaa', transition: '0.2s' }}
        >
          Multi Color
        </button>
      </div>

      {/* SINGLE MODE UI */}
      {mode === "single" && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
          
          {/* Premade Palette */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', backgroundColor: deepBg, padding: '10px 15px', borderRadius: '6px', border: `1px solid ${borderColor}` }}>
            <span style={{ fontSize: '12px', color: '#888', fontWeight: 'bold', letterSpacing: '1px' }}>PRESETS:</span>
            {PREMADE_COLORS.map(color => (
              <ColorGem 
                key={color} 
                color={color} 
                tooltip={`Set to ${color}`} 
                isActive={singleColor.toUpperCase() === color}
                onClick={() => setSingleColor(color)}
              />
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '6px', padding: '5px 10px' }}>
            {/* Native OS Color Picker */}
            <input type="color" value={singleColor} onChange={(e) => setSingleColor(e.target.value)} style={{ width: '30px', height: '30px', padding: '0', border: 'none', borderRadius: '50%', cursor: 'pointer', backgroundColor: 'transparent' }} title="Custom Color" />
            <input type="text" value={singleText} onChange={(e) => { if (totalLengthSingle(e.target.value) <= 140) setSingleText(e.target.value) }} placeholder="Type your message here..." style={{ flex: 1, backgroundColor: 'transparent', border: 'none', color: '#fff', outline: 'none', fontSize: '14px' }} />
          </div>
        </div>
      )}

      {/* MULTI MODE UI */}
      {mode === "multi" && (
        <div style={{ marginBottom: '20px' }}>
          
          {/* Premade Palette - Instantly adds a section */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', backgroundColor: deepBg, padding: '10px 15px', borderRadius: '6px', marginBottom: '15px', border: `1px solid ${borderColor}` }}>
            <span style={{ fontSize: '12px', color: '#888', fontWeight: 'bold', letterSpacing: '1px' }}>CLICK TO ADD:</span>
            {PREMADE_COLORS.map(color => (
              <ColorGem 
                key={color} 
                color={color} 
                tooltip={`Add new ${color} segment`} 
                isActive={false}
                onClick={() => setSections([...sections, { id: Date.now(), color: color, text: "" }])}
              />
            ))}
          </div>

          <div className="hide-scroll" style={{ maxHeight: '250px', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px', paddingRight: '5px' }}>
            {sections.map((section) => (
              <div key={section.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '6px 10px' }}>
                
                {/* Native OS Color Picker */}
                <input type="color" value={section.color} onChange={(e) => {
                  const updated = sections.map(s => s.id === section.id ? { ...s, color: e.target.value } : s);
                  if (totalLengthMulti(updated) <= 140) setSections(updated);
                }} style={{ width: '28px', height: '28px', padding: '0', border: 'none', borderRadius: '50%', cursor: 'pointer', backgroundColor: 'transparent', flexShrink: 0 }} />
                
                <input type="text" value={section.text} onChange={(e) => {
                  const updated = sections.map(s => s.id === section.id ? { ...s, text: e.target.value } : s);
                  if (totalLengthMulti(updated) <= 140) setSections(updated);
                }} placeholder="Text segment..." style={{ flex: 1, minWidth: 0, backgroundColor: 'transparent', border: 'none', color: '#fff', outline: 'none', fontSize: '14px' }} />
                
                {sections.length > 1 && (
                   <button onClick={() => setSections(sections.filter(s => s.id !== section.id))} style={{ background: 'none', border: 'none', color: softRed, cursor: 'pointer', fontSize: '18px', padding: '0 4px', lineHeight: 1 }}>×</button>
                )}
              </div>
            ))}
            
            {/* Custom segment adder */}
            <button 
              onClick={() => setSections([...sections, { id: Date.now(), color: "#FFFFFF", text: "" }])} 
              style={{ minHeight: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', color: '#aaa', border: `1px dashed ${borderColor}`, borderRadius: '8px', cursor: 'pointer', fontSize: '13px', transition: '0.2s' }} 
              onMouseEnter={(e) => {e.target.style.color = '#fff'; e.target.style.borderColor = '#aaa'; e.target.style.backgroundColor = deepBg}} 
              onMouseLeave={(e) => {e.target.style.color = '#aaa'; e.target.style.borderColor = borderColor; e.target.style.backgroundColor = 'transparent'}}
            >
              + Custom Segment
            </button>
          </div>
        </div>
      )}

      {/* PREVIEW BOX */}
      <div style={{ backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '6px', padding: '15px', position: 'relative', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
           <span style={{ fontSize: '11px', color: '#888', fontWeight: 'bold', letterSpacing: '1px' }}>LIVE CHAT PREVIEW</span>
           <span style={{ fontSize: '11px', color: activeLength > 130 ? softRed : '#888', fontWeight: 'bold' }}>{activeLength} / 140 CHARS</span>
        </div>
        
        <div style={{ minHeight: '40px', fontSize: '14px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'monospace' }}>
          {mode === "single" ? (
            singleText ? <span style={{ color: singleColor }}>{singleText}</span> : <span style={{ color: '#555' }}>Preview will appear here…</span>
          ) : sections.some((s) => s.text) ? (
            sections.map((s) => <span key={s.id} style={{ color: s.color }}>{s.text}</span>)
          ) : (
            <span style={{ color: '#555' }}>Preview will appear here…</span>
          )}
        </div>
      </div>

      {/* ACTIONS */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button onClick={resetAll} style={{ flex: 1, padding: '10px', backgroundColor: 'transparent', border: `1px solid ${softRed}`, color: softRed, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }} onMouseEnter={(e) => { e.target.style.backgroundColor = softRed; e.target.style.color = deepBg }} onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = softRed }}>
          Reset
        </button>
        <button onClick={() => copyText(mode === "single" ? encodeSingle(singleText, singleColor) : encodeMulti(sections))} style={{ flex: 2, padding: '10px', backgroundColor: softBlue, border: 'none', color: deepBg, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }} onMouseEnter={(e) => e.target.style.filter = 'brightness(1.1)'} onMouseLeave={(e) => e.target.style.filter = 'brightness(1)'}>
          Copy Chat Code
        </button>
      </div>

      {/* OS-STYLE TOAST NOTIFICATION (TOP RIGHT) */}
      {showCopied && (
        <div style={{ 
          position: 'fixed', top: '30px', right: '30px', 
          backgroundColor: cardBg, border: `1px solid ${borderColor}`, borderLeft: `4px solid ${softBlue}`, 
          color: '#fff', padding: '15px 20px', borderRadius: '8px', 
          display: 'flex', alignItems: 'center', gap: '15px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)', zIndex: 9999, 
          animation: 'fadeIn 0.2s ease' 
        }}>
          <div style={{ backgroundColor: 'rgba(93, 188, 210, 0.2)', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: softBlue, fontSize: '16px', fontWeight: 'bold' }}>✓</span>
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '14px', color: '#e0e0e0', paddingBottom: '2px' }}>Success</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#aaa' }}>Chat code copied to clipboard</p>
          </div>
        </div>
      )}
    </div>
  );
}