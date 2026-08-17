import { useState } from 'react';
import buildsData from '../data/builds.json';
import AdminDashboard from './tools/AdminDashboard'; // <-- Make sure this path is perfectly matched to your setup!

// --- THEME STYLES ---
const softBlue = '#5dbcd2'; 
const softRed = '#e06c75';
const borderColor = '#2a2a35';
const cardBg = '#111118';
const deepBg = '#0b0b10';

const containerStyle = { padding: '25px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.3s ease' };
const sectionHeaderStyle = { fontSize: '16px', color: softBlue, margin: '25px 0 15px 0', borderBottom: `1px solid ${borderColor}`, paddingBottom: '8px' };

const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http')) return imagePath;

  // The leading slash '/' tells Vite to look directly in the 'public' folder!
  return `/images/${imagePath}`;
};

// --- REUSABLE ITEM CARD (Now Bigger & Zooms on Hover!) ---
const ItemBox = ({ data }) => (
  <div style={{
    backgroundColor: deepBg,
    border: `1px solid ${borderColor}`,
    borderRadius: '8px',
    padding: '15px', 
    width: '150px',  
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    transition: 'all 0.2s ease', 
    cursor: 'default',
    position: 'relative',
    zIndex: 1
  }}
  onMouseEnter={(e) => { 
    e.currentTarget.style.borderColor = softBlue; 
    e.currentTarget.style.transform = 'scale(1.08) translateY(-4px)'; 
    e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.5)'; 
    e.currentTarget.style.zIndex = 10; 
  }}
  onMouseLeave={(e) => { 
    e.currentTarget.style.borderColor = borderColor; 
    e.currentTarget.style.transform = 'scale(1) translateY(0)'; 
    e.currentTarget.style.boxShadow = 'none';
    e.currentTarget.style.zIndex = 1;
  }}
  >
    <img src={getImageUrl(data.image)} alt={data.name} style={{ width: '100%', height: '110px', objectFit: 'contain', marginBottom: '12px' }} />
    
    <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#fff', lineHeight: '1.2', marginBottom: '6px' }}>{data.name}</span>
    <span style={{ fontSize: '12px', color: '#aaa', marginBottom: data.description ? '8px' : '0' }}>{data.slot}</span>
    
    {data.description && (
      <span style={{ fontSize: '11px', color: '#888', fontStyle: 'italic', lineHeight: '1.3', borderTop: `1px dashed ${borderColor}`, paddingTop: '8px', width: '100%' }}>
        {data.description}
      </span>
    )}
  </div>
);

export default function BuildsView() {
  const [selectedGun, setSelectedGun] = useState(null);
  const [selectedBuild, setSelectedBuild] = useState(null);
  const [isDashboardActive, setIsDashboardActive] = useState(false); 

  // ==========================================
  // VIEW 4: ADMIN DASHBOARD (DEV ONLY)
  // ==========================================
  if (isDashboardActive) {
    return (
      <div style={containerStyle}>
        <div style={{ marginBottom: '20px' }}>
          <button 
            onClick={() => setIsDashboardActive(false)}
            style={{ 
              backgroundColor: 'transparent', border: 'none', color: softBlue, 
              cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', 
              gap: '5px', padding: 0, transition: 'opacity 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            ← Back to Armory
          </button>
        </div>
        
        <AdminDashboard />
      </div>
    );
  }

  // ==========================================
  // VIEW 3: DETAILED BUILD VIEW (Armor/Mods Grid)
  // ==========================================
  if (selectedBuild) {
    return (
      <div style={containerStyle}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
          <button 
            onClick={() => setSelectedBuild(null)}
            style={{ 
              backgroundColor: 'transparent', border: 'none', color: softBlue, 
              cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', 
              gap: '5px', padding: 0, transition: 'opacity 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            ← Back to Builds
          </button>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '22px', marginLeft: '10px' }}>{selectedBuild.buildName}</h2>
        </div>

        <h3 style={sectionHeaderStyle}>Weapons</h3>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          {selectedBuild.weapons.map((item, i) => <ItemBox key={`weapon-${i}`} data={item} />)}
        </div>

        <h3 style={sectionHeaderStyle}>Armor</h3>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          {selectedBuild.armor.map((item, i) => <ItemBox key={`armor-${i}`} data={item} />)}
        </div>

        <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <h3 style={sectionHeaderStyle}>Mods</h3>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              {selectedBuild.mods.map((item, i) => <ItemBox key={`mod-${i}`} data={item} />)}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '40px', marginTop: '10px' }}>
          <div>
            <h3 style={sectionHeaderStyle}>Calibration</h3>
            <div style={{ display: 'flex', gap: '15px' }}>
              {selectedBuild.calibration.map((item, i) => <ItemBox key={`calib-${i}`} data={item} />)}
            </div>
          </div>

          {selectedBuild.videoGuide && (
            <div>
              <h3 style={sectionHeaderStyle}>Video Guide</h3>
              <a href={selectedBuild.videoGuide.url} target="_blank" rel="noreferrer" style={{ display: 'block', textDecoration: 'none' }}>
                <div style={{ 
                  backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '8px', 
                  overflow: 'hidden', width: '220px', transition: 'border-color 0.2s ease' 
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = softRed}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = borderColor}
                >
                  <img src={getImageUrl(selectedBuild.videoGuide.thumbnail)} alt="Video Thumbnail" style={{ width: '100%', height: '120px', objectFit: 'cover' }} />
                  <div style={{ padding: '10px', textAlign: 'center', backgroundColor: softRed, color: deepBg, fontSize: '13px', fontWeight: 'bold' }}>
                    ▶ Watch Guide
                  </div>
                </div>
              </a>
            </div>
          )}
        </div>

      </div>
    );
  }

  // ==========================================
  // VIEW 2: BUILDS FOR SELECTED GUN
  // ==========================================
  if (selectedGun) {
    return (
      <div style={containerStyle}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
          <button 
            onClick={() => setSelectedGun(null)}
            style={{ 
              backgroundColor: 'transparent', border: 'none', color: softBlue, 
              cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', 
              gap: '5px', padding: 0, transition: 'opacity 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            ← Back to Armory
          </button>
          <div style={{ marginLeft: '10px' }}>
            <h2 style={{ margin: 0, color: softBlue, fontSize: '22px' }}>{selectedGun.gunName} Builds</h2>
            <span style={{ color: '#aaa', fontSize: '14px' }}>Select a variant below</span>
          </div>
        </div>

        {selectedGun.builds.length === 0 ? (
          <p style={{ color: '#555', fontStyle: 'italic' }}>No builds currently available for this weapon.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {selectedGun.builds.map((build) => (
              <div 
                key={build.id} 
                onClick={() => setSelectedBuild(build)}
                style={{ 
                  backgroundColor: cardBg, borderRadius: '8px', padding: '15px', cursor: 'pointer',
                  border: `1px solid ${borderColor}`, transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = softBlue; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.15)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <img 
                  src={getImageUrl(build.thumbnail)} 
                  alt={build.buildName} 
                  style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '4px', marginBottom: '15px', backgroundColor: deepBg }} 
                />
                <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#fff' }}>{build.buildName}</h3>
                <span style={{ color: softBlue, fontSize: '13px', fontWeight: 'bold' }}>View Setup →</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // VIEW 1: MAIN ARMORY GRID (List of Guns)
  // ==========================================
  return (
    <div style={containerStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <div>
          <h2 style={{ margin: '0 0 5px 0', color: softBlue }}>Meta Armory</h2>
          <p style={{ margin: 0, color: '#aaa' }}>Select a weapon below to view available builds.</p>
        </div>
        
        {import.meta.env.DEV && (
          <button 
            onClick={() => setIsDashboardActive(true)}
            style={{ 
              backgroundColor: softBlue, color: deepBg, border: 'none', 
              padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', 
              fontWeight: 'bold', transition: '0.2s', display: 'flex', alignItems: 'center', gap: '8px'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#4ca6b8'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = softBlue; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            🛠️ Open Admin Dashboard
          </button>
        )}
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {buildsData.map((gun, index) => (
          <div 
            key={index} 
            onClick={() => setSelectedGun(gun)}
            style={{ 
              backgroundColor: cardBg, borderRadius: '8px', padding: '15px', cursor: 'pointer',
              border: `1px solid ${borderColor}`, transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = softBlue; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.15)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <img 
              src={getImageUrl(gun.gunThumbnail)} 
              alt={gun.gunName} 
              style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '4px', marginBottom: '15px', backgroundColor: deepBg }} 
            />
            <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#fff' }}>{gun.gunName}</h3>
            <span style={{ color: '#aaa', fontSize: '12px', backgroundColor: deepBg, border: `1px solid ${borderColor}`, padding: '4px 10px', borderRadius: '4px', width: 'fit-content', marginBottom: '10px' }}>
              {gun.category}
            </span>
            <span style={{ color: softBlue, fontSize: '13px', fontWeight: 'bold' }}>
              {gun.builds.length} {gun.builds.length === 1 ? 'Build' : 'Builds'} Available →
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}