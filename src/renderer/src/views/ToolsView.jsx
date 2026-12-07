import { useState, useEffect, useLayoutEffect, useRef } from 'react';

// Import all individual tool components here
import ColorTextTool from './tools/ColorTextTool';
import DiscordTimestampTool from './tools/DiscordTimestampTool';
import AcidFarm from './tools/AcidFarm';
import BlackTideFuelFarm from './tools/BlackTideFuelFarm';
import FuelFarm from './tools/FuelFarm';

const softBlue = '#5dbcd2'; 
const softRed = '#e06c75';
const cardBg = '#111118';
const deepBg = '#0b0b10';
const borderColor = '#2a2a35';

// ==========================================
// --- REUSABLE BACK BUTTON (PREMIUM UI) ---
// ==========================================
const BackButton = ({ onClick, text }) => {
  const [isHovered, setIsHovered] = useState(false);
  const baseColor = softBlue;
  
  return (
    <button 
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ 
        backgroundColor: isHovered ? baseColor : 'transparent', 
        color: isHovered ? deepBg : baseColor, 
        border: `1px solid ${baseColor}`, 
        padding: '8px 16px', 
        borderRadius: '6px', 
        cursor: 'pointer', 
        fontWeight: 'bold', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '6px', 
        transition: 'all 0.2s ease',
        fontSize: '13px',
        flexShrink: 0,
        whiteSpace: 'nowrap'
      }}
    >
      ← {text}
    </button>
  );
};

// --- THE TOOL REGISTRY ---
// Add new tools to this array as you build them!
const TOOLS_REGISTRY = [
  { 
    id: 'colorText', 
    icon: '🎨', 
    title: 'Chat Color Formatter', 
    desc: 'Generate color-coded hex strings for world chat.', 
    component: ColorTextTool 
  },
  { 
    id: 'discordTimestamp', 
    icon: '⏳', 
    title: 'Discord Timestamp Generator', 
    desc: 'Create formatted timestamps for Discord messages.', 
    component: DiscordTimestampTool 
  },
  { 
    id: 'acidFarm', 
    icon: '⚗️', 
    title: 'Setup Acid Farm', 
    desc: 'Optimize machine counts, power usage, and daily yields for passive Acid Farm.', 
    component: AcidFarm
  },
  { 
    id: 'blackTide', 
    icon: '🛢️', 
    title: 'Setup Black Tide Fuel Farm', 
    desc: 'Optimize machine counts, power usage, and daily yields for passive Black Tide Fuel Farm.', 
    component: BlackTideFuelFarm
  },
  { 
    id: 'fuelFarm', 
    icon: '⛽', 
    title: 'Setup Fuel Farm', 
    desc: 'Optimize machine counts, power usage, and daily yields for passive Fuel Farm.', 
    component: FuelFarm
  }
];

// Reusable card for the grid
const ToolCard = ({ icon, title, desc, onClick }) => (
  <div 
    onClick={onClick}
    style={{ 
      backgroundColor: cardBg, 
      padding: '20px', 
      borderRadius: '8px', 
      border: `1px solid ${borderColor}`, 
      cursor: 'pointer', 
      transition: 'all 0.2s ease', 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '10px' 
    }}
    onMouseEnter={(e) => { 
      e.currentTarget.style.border = `1px solid ${softBlue}`; 
      e.currentTarget.style.transform = 'translateY(-3px)'; 
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.15)';
    }}
    onMouseLeave={(e) => { 
      e.currentTarget.style.border = `1px solid ${borderColor}`; 
      e.currentTarget.style.transform = 'translateY(0)'; 
      e.currentTarget.style.boxShadow = 'none';
    }}
  >
    <div style={{ fontSize: '24px' }}>{icon}</div>
    <h4 style={{ margin: 0, color: '#fff', fontSize: '15px' }}>{title}</h4>
    <p style={{ margin: 0, color: '#aaa', fontSize: '13px', lineHeight: '1.4' }}>{desc}</p>
  </div>
);

export default function ToolsView() {
  const containerRef = useRef(null);

  // 1. Initialize state from storage instead of just 'null'
  const [activeToolId, setActiveToolId] = useState(() => {
    return sessionStorage.getItem('savedActiveTool') || null;
  });

  // 2. Automatically save the choice whenever it changes
  useEffect(() => {
    if (activeToolId) {
      sessionStorage.setItem('savedActiveTool', activeToolId);
    } else {
      sessionStorage.removeItem('savedActiveTool');
    }
  }, [activeToolId]);

  // 3. Reset scroll position to top whenever opening or closing a tool
  useLayoutEffect(() => {
    let el = containerRef.current;
    while (el) {
      if (el.scrollTop > 0) {
        el.scrollTop = 0;
      }
      el = el.parentElement;
    }
    window.scrollTo(0, 0);
  }, [activeToolId]);

  // Find the currently active tool from the registry
  const activeTool = TOOLS_REGISTRY.find(t => t.id === activeToolId);

  // If a tool is selected, render it inside a wrapper with a back button
  if (activeTool) {
    const ToolComponent = activeTool.component;
    
    return (
      <div
        ref={containerRef}
        style={{ padding: '25px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.2s ease' }}
      >
        
        {/* PREMIUM SHARED HEADER (Fixed Spacing) */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: softBlue, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', flex: 1, lineHeight: '1.2' }}>
              <span style={{ fontSize: '24px' }}>{activeTool.icon}</span> {activeTool.title}
            </h2>
            <BackButton onClick={() => setActiveToolId(null)} text="Back to Tools Hub" />
          </div>
          <p style={{ color: '#aaa', margin: 0 }}>{activeTool.desc}</p>
        </div>

        {/* The actual tool component renders here without its own header */}
        <ToolComponent />
        
      </div>
    );
  }

  // Otherwise, render the Hub Grid
  return (
    <div
      ref={containerRef}
      style={{ padding: '25px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.3s ease' }}
    >
      
      {/* HUB HEADER (Fixed Spacing) */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, color: softBlue, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', flex: 1, lineHeight: '1.2' }}>
            <span style={{ fontSize: '24px' }}>🔧</span> Tools Hub
          </h2>
        </div>
        <p style={{ color: '#aaa', margin: 0 }}>Select a utility from the grid below.</p>
      </div>
      
      {/* Dynamic Scalable Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {TOOLS_REGISTRY.map((tool) => (
          <ToolCard 
            key={tool.id}
            icon={tool.icon}
            title={tool.title}
            desc={tool.desc}
            onClick={() => setActiveToolId(tool.id)}
          />
        ))}
      </div>
    </div>
  );
}