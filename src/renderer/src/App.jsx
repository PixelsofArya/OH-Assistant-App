import { useState, useEffect } from 'react'
import NavBar from './NavBar'
import useGameTimers from './hooks/useGameTimers'

// Views
import HomeView from './views/HomeView'
import SchedulerView from './views/SchedulerView'
import TasksView from './views/TasksView'
import BuildsView from './views/BuildsView'
import ResourcesView from './views/ResourcesView'
import RefillView from './views/RefillView'
import ToolsView from './views/ToolsView'
import SettingsView from './views/SettingsView'

const SidebarItem = ({ icon, label, isActive, onClick, isComingSoon }) => (
  <div 
    onClick={isComingSoon ? null : onClick}
    style={{
      padding: '12px 16px',
      margin: '4px 10px',
      borderRadius: '6px',
      cursor: isComingSoon ? 'not-allowed' : 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: isActive ? 'rgba(93, 188, 210, 0.15)' : 'transparent',
      borderLeft: isActive ? '4px solid #5dbcd2' : '4px solid transparent',
      color: isActive ? '#5dbcd2' : '#aaa',
      transition: 'all 0.2s ease',
      position: 'relative', // Allows absolute overlay for the SOON badge
      overflow: 'hidden'
    }}
    onMouseEnter={(e) => !isActive && !isComingSoon && (e.currentTarget.style.color = '#fff')}
    onMouseLeave={(e) => !isActive && !isComingSoon && (e.currentTarget.style.color = '#aaa')}
  >
    {/* Icon & Label Container (Blurred & dimmed if Coming Soon) */}
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: '12px',
      filter: isComingSoon ? 'blur(1.5px)' : 'none', // Gives the tab name a blurred locked effect
      opacity: isComingSoon ? 0.35 : 1, // Dims the text underneath
      userSelect: 'none',
      whiteSpace: 'nowrap' // Prevents text from ever wrapping onto two lines
    }}>
      <span style={{ fontSize: '20px' }}>{icon}</span>
      <span style={{ fontSize: '15px', fontWeight: isActive ? '700' : '600' }}>{label}</span>
    </div>

    {/* Overlay SOON Badge */}
    {isComingSoon && (
      <span style={{ 
        position: 'absolute',
        right: '12px',
        fontSize: '10px', 
        backgroundColor: '#111118', // Solid dark bg overlays cleanly on top of blurred text
        border: '1px solid #e06c75', 
        color: '#e06c75', 
        padding: '2px 8px', 
        borderRadius: '4px',
        fontWeight: 'bold',
        letterSpacing: '0.5px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.8)',
        zIndex: 2
      }}>
        SOON
      </span>
    )}
  </div>
);

function App() {
  const [activeTab, setActiveTab] = useState('home');

  const timerData = useGameTimers();

  useEffect(() => {
    const traySetting = localStorage.getItem('armory_minimize_tray') !== 'false'; 
    const startupSetting = localStorage.getItem('armory_run_startup') === 'true'; 
    
    if (window.api) {
      if (window.api.setTrayBehavior) window.api.setTrayBehavior(traySetting);
      if (window.api.setStartupBehavior) window.api.setStartupBehavior(startupSetting);
    }
  }, []);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#0b0b10', color: '#e0e0e0', overflow: 'hidden' }}>
      <NavBar />
      
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* SIDEBAR NAVIGATION */}
        <div style={{ width: '220px', backgroundColor: '#111118', borderRight: '1px solid #2a2a35', display: 'flex', flexDirection: 'column', paddingTop: '20px', paddingBottom: '20px', flexShrink: 0 }}>
          <SidebarItem icon="🕒" label="Dashboard" isActive={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <SidebarItem icon="⏰" label="Scheduler" isActive={activeTab === 'scheduler'} onClick={() => setActiveTab('scheduler')} />
          <SidebarItem icon="🛠️" label="Tools" isActive={activeTab === 'tools'} onClick={() => setActiveTab('tools')} />
          <SidebarItem icon="📋" label="Tasks" isActive={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} />
          <SidebarItem icon="⚔️" label="Meta Builds" isActive={activeTab === 'builds'} isComingSoon={true} />
          <SidebarItem icon="📦" label="Resources" isActive={activeTab === 'resources'} isComingSoon={true} />
          <SidebarItem icon="⛽" label="Refill Planner" isActive={activeTab === 'refill'} isComingSoon={true} />
          <SidebarItem icon="🖼️" label="Gallery" isActive={activeTab === 'gallery'} isComingSoon={true} />
          
          <div style={{ flex: 1 }} /> 
          <SidebarItem icon="⚙️" label="Settings" isActive={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="hide-scroll" style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
           <div style={{ display: activeTab === 'home' ? 'block' : 'none' }}>
             <HomeView {...timerData} />
           </div>
           
           <div style={{ display: activeTab === 'scheduler' ? 'block' : 'none' }}>
             <SchedulerView />
           </div>
           
           <div style={{ display: activeTab === 'tools' ? 'block' : 'none' }}>
             <ToolsView />
           </div>
           
           <div style={{ display: activeTab === 'tasks' ? 'block' : 'none' }}>
             <TasksView />
           </div>
           
           <div style={{ display: activeTab === 'builds' ? 'block' : 'none' }}>
             <BuildsView />
           </div>
           
           <div style={{ display: activeTab === 'resources' ? 'block' : 'none' }}>
             <ResourcesView />
           </div>
           
           <div style={{ display: activeTab === 'refill' ? 'block' : 'none' }}>
             <RefillView />
           </div>
           
           <div style={{ display: activeTab === 'settings' ? 'block' : 'none' }}>
             <SettingsView />
           </div>
        </div>
      </div>
    </div>
  )
}

export default App;