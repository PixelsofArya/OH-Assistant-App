import { useState } from 'react';

// Import all individual tool components here
import ColorTextTool from './tools/ColorTextTool';

const softBlue = '#5dbcd2'; 
const cardBg = '#111118';
const borderColor = '#2a2a35';

// --- THE TOOL REGISTRY ---
// Add new tools to this array as you build them!
const TOOLS_REGISTRY = [
  { 
    id: 'colorText', 
    icon: '🎨', 
    title: 'Chat Color Formatter', 
    desc: 'Generate color-coded hex strings for world chat.', 
    component: ColorTextTool 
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
      e.currentTarget.style.transform = 'translateY(-2px)'; 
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
  const [activeToolId, setActiveToolId] = useState(null);

  // Find the currently active tool from the registry
  const activeTool = TOOLS_REGISTRY.find(t => t.id === activeToolId);

  // If a tool is selected, render it inside a wrapper with a back button
  if (activeTool) {
    const ToolComponent = activeTool.component;
    
    return (
      <div style={{ maxWidth: '700px', margin: '0 auto', animation: 'fadeIn 0.2s ease' }}>
        
        {/* Universal Back Button for all tools */}
        <button 
          onClick={() => setActiveToolId(null)} 
          style={{ 
            backgroundColor: 'transparent', 
            border: 'none', 
            color: softBlue, 
            cursor: 'pointer', 
            marginBottom: '15px', 
            fontWeight: 'bold', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '5px', 
            padding: 0,
            transition: 'opacity 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
          onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
        >
          ← Back to Tools Hub
        </button>
        
        {/* Tool Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <span style={{ fontSize: '28px' }}>{activeTool.icon}</span>
          <div>
            <h2 style={{ margin: '0 0 4px 0', color: '#e0e0e0', fontSize: '20px' }}>{activeTool.title}</h2>
            <p style={{ margin: 0, color: '#888', fontSize: '13px' }}>{activeTool.desc}</p>
          </div>
        </div>

        {/* The actual tool component renders here */}
        <ToolComponent />
        
      </div>
    );
  }

  // Otherwise, render the Hub Grid
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      <h3 style={{ margin: '0 0 20px 0', color: '#e0e0e0', fontSize: '18px' }}>Tools Hub</h3>
      
      {/* Dynamic Scalable Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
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