import { useState, useEffect, useLayoutEffect, useRef } from 'react'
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
import GalleryView from './views/GalleryView'
import AboutView from './views/AboutView'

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
      position: 'relative', 
      overflow: 'hidden'
    }}
    onMouseEnter={(e) => !isActive && !isComingSoon && (e.currentTarget.style.color = '#fff')}
    onMouseLeave={(e) => !isActive && !isComingSoon && (e.currentTarget.style.color = '#aaa')}
  >
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: '12px',
      filter: isComingSoon ? 'blur(1.5px)' : 'none', 
      opacity: isComingSoon ? 0.35 : 1, 
      userSelect: 'none',
      whiteSpace: 'nowrap' 
    }}>
      <span style={{ fontSize: '20px' }}>{icon}</span>
      <span style={{ fontSize: '15px', fontWeight: isActive ? '700' : '600' }}>{label}</span>
    </div>

    {isComingSoon && (
      <span style={{ 
        position: 'absolute',
        right: '12px',
        fontSize: '10px', 
        backgroundColor: '#111118', 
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
  
  // This state tracks "refresh counters" so we can force a view to reset
  const [resetKeys, setResetKeys] = useState({}); 

  const mainScrollRef = useRef(null);
  const timerData = useGameTimers();

  useEffect(() => {
    const traySetting = localStorage.getItem('armory_minimize_tray') !== 'false'; 
    const startupSetting = localStorage.getItem('armory_run_startup') === 'true'; 
    
    if (window.api) {
      if (window.api.setTrayBehavior) window.api.setTrayBehavior(traySetting);
      if (window.api.setStartupBehavior) window.api.setStartupBehavior(startupSetting);
    }
  }, []);

  // Reset scroll to top whenever switching tabs or re-clicking the active tab
  useLayoutEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [activeTab, resetKeys]);

  // --- SMART NAVIGATION LOGIC ---
  const handleNavClick = (tabId) => {
    if (activeTab === tabId) {
      // User clicked the tab they are ALREADY on -> Trigger a Reset!
      if (tabId === 'tools') {
        sessionStorage.removeItem('savedActiveTool');
      } else if (tabId === 'builds') {
        sessionStorage.removeItem('savedMetaGun');
        sessionStorage.removeItem('savedMetaBuild');
      }
      
      // Updating the key forces React to completely unmount and remount the component
      setResetKeys(prev => ({
        ...prev,
        [tabId]: (prev[tabId] || 0) + 1
      }));
    } else {
      // Otherwise, just switch tabs normally
      setActiveTab(tabId);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#0b0b10', color: '#e0e0e0', overflow: 'hidden' }}>
      <NavBar />
      
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* SIDEBAR NAVIGATION */}
        <div style={{ width: '220px', backgroundColor: '#111118', borderRight: '1px solid #2a2a35', display: 'flex', flexDirection: 'column', paddingTop: '20px', paddingBottom: '20px', flexShrink: 0 }}>
          <SidebarItem icon="🕒" label="Dashboard" isActive={activeTab === 'home'} onClick={() => handleNavClick('home')} />
          <SidebarItem icon="⏰" label="Scheduler" isActive={activeTab === 'scheduler'} onClick={() => handleNavClick('scheduler')} />
          <SidebarItem icon="🛠️" label="Tools" isActive={activeTab === 'tools'} onClick={() => handleNavClick('tools')} />
          <SidebarItem icon="📋" label="Tasks" isActive={activeTab === 'tasks'} onClick={() => handleNavClick('tasks')} />
          {/* <SidebarItem icon="⚔️" label="Meta Builds" isActive={activeTab === 'builds'} isComingSoon={true} /> */}
          <SidebarItem icon="🖼️" label="Gallery" isActive={activeTab === 'gallery'} onClick={() => handleNavClick('gallery')} />
          <SidebarItem icon="⚔️" label="Meta Builds" isActive={activeTab === 'builds'} isComingSoon={true} />
          {/* <SidebarItem icon="📦" label="Resources" isActive={activeTab === 'resources'} isComingSoon={true} />
          <SidebarItem icon="⛽" label="Refill Planner" isActive={activeTab === 'refill'} isComingSoon={true} /> */}
          
          <div style={{ flex: 1 }} /> 
          <SidebarItem icon="⚙️" label="Settings" isActive={activeTab === 'settings'} onClick={() => handleNavClick('settings')} />
          <SidebarItem icon="ℹ️" label="About" isActive={activeTab === 'about'} onClick={() => handleNavClick('about')} />
        </div>

        {/* MAIN CONTENT AREA */}
        <div
          ref={mainScrollRef}
          className="hide-scroll"
          style={{ flex: 1, overflowY: 'auto', padding: activeTab === 'about' ? '0px' : '25px' }}
        >
          <div style={{ display: activeTab === 'home' ? 'block' : 'none' }}>
            <HomeView {...timerData} />
          </div>
          
          <div style={{ display: activeTab === 'scheduler' ? 'block' : 'none' }}>
            <SchedulerView />
          </div>
          
          <div style={{ display: activeTab === 'tools' ? 'block' : 'none' }}>
            {/* The key prop allows us to forcefully refresh the view from scratch */}
            <ToolsView key={`tools-${resetKeys.tools || 0}`} />
          </div>
          
          <div style={{ display: activeTab === 'tasks' ? 'block' : 'none' }}>
            <TasksView />
          </div>
          
          <div style={{ display: activeTab === 'builds' ? 'block' : 'none' }}>
            {/* The key prop allows us to forcefully refresh the view from scratch */}
            <BuildsView key={`builds-${resetKeys.builds || 0}`} />
          </div>
          
          <div style={{ display: activeTab === 'settings' ? 'block' : 'none' }}>
            <SettingsView />
          </div>

          <div style={{ padding: '0px', display: activeTab === 'about' ? 'block' : 'none' }}>
            <AboutView />
          </div>

          <div style={{ display: activeTab === 'gallery' ? 'block' : 'none' }}>
            <GalleryView />
          </div>

          <div style={{ display: activeTab === 'resources' ? 'block' : 'none' }}>
            <ResourcesView />
          </div>

          <div style={{ display: activeTab === 'refill' ? 'block' : 'none' }}>
            <RefillView />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App;