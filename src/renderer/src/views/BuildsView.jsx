import React, { useState, useEffect, lazy, Suspense } from 'react';
import equipmentData from '../data/equipment.json'; 

// ==========================================
// --- DYNAMIC FOLDER IMPORT (VITE MAGIC) ---
// ==========================================
const buildFiles = import.meta.glob('../data/builds/*.json', { eager: true });
const buildsData = Object.values(buildFiles).map((file) => file.default || file);

// ==========================================
// --- DEV ONLY: DYNAMIC ADMIN DASHBOARD ---
// ==========================================
const AdminDashboard = import.meta.env.DEV 
  ? lazy(() => import('./tools/AdminDashboard')) 
  : () => null;

// --- THEME STYLES ---
const softBlue = '#5dbcd2'; 
const softRed = '#e06c75';
const borderColor = '#2a2a35';
const cardBg = '#111118';
const deepBg = '#0b0b10';

const containerStyle = { padding: '25px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.3s ease' };

const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http')) return imagePath;
  return `/images/${imagePath}`;
};

// ==========================================
// --- REUSABLE BACK BUTTON (PREMIUM UI) ---
// ==========================================
const BackButton = ({ onClick, text, isCloseAction }) => {
  const [isHovered, setIsHovered] = useState(false);
  const baseColor = isCloseAction ? softRed : softBlue;
  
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
      {isCloseAction ? '✖' : '←'} {text}
    </button>
  );
};

// ==========================================
// --- TEXT-ONLY HOVER TOOLTIP ---
// ==========================================
const HoverTooltip = ({ name, hide, itemNotes, calibration, mod, mousePos, isDeviant }) => {
  const getNotes = (notesData) => {
    if (!notesData) return null;
    if (typeof notesData === 'string') return notesData;
    return `${notesData.subtitle || ''} ${notesData.effect || ''}`.trim();
  };

  const calibNotes = calibration ? getNotes(calibration.notes) : null;
  const modNotes = mod ? getNotes(mod.notes) : null;

  // --- SMART DYNAMIC POSITIONING LOGIC ---
  const tooltipWidth = 280; 
  const estimatedHeight = 180; 
  const cursorOffset = 18; 
  const safetyBuffer = 30; 
  
  const flipX = (mousePos.x + tooltipWidth + safetyBuffer) > window.innerWidth;
  const flipY = (mousePos.y + estimatedHeight + safetyBuffer) > window.innerHeight;

  const hasEnhancements = calibration || mod || hide || itemNotes;
  const showFallback = !hasEnhancements && !isDeviant;

  return (
    <div style={{
      position: 'fixed', 
      left: flipX ? mousePos.x - cursorOffset : mousePos.x + cursorOffset,
      top: flipY ? mousePos.y - cursorOffset : mousePos.y + cursorOffset,
      transform: `translate(${flipX ? '-100%' : '0'}, ${flipY ? '-100%' : '0'})`,
      backgroundColor: 'rgba(11, 11, 16, 0.98)', 
      border: `1px solid ${softBlue}`,
      padding: '20px', 
      borderRadius: '8px', 
      width: `${tooltipWidth}px`, 
      zIndex: 9999, 
      boxShadow: '0 15px 40px rgba(0,0,0,0.9)', 
      pointerEvents: 'none', 
      textAlign: 'left',
      animation: 'fadeIn 0.15s ease-out',
      boxSizing: 'border-box' 
    }}>
      <div style={{ 
        borderBottom: (hasEnhancements || showFallback) ? `1px solid ${borderColor}` : 'none', 
        paddingBottom: (hasEnhancements || showFallback) ? '10px' : '0', 
        marginBottom: (hasEnhancements || showFallback) ? '14px' : '0' 
      }}>
        <div style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
          {name}
        </div>
        {itemNotes && <div style={{ fontSize: '12.5px', color: '#bbb', marginTop: '6px', lineHeight: '1.4' }}>{itemNotes}</div>}
      </div>
      
      {calibration && (
        <div style={{ marginBottom: (hide || mod) ? '16px' : '0' }}>
          <div style={{ fontSize: '14px', color: softBlue, fontWeight: 'bold', marginBottom: '6px' }}>
             <span style={{ color: '#666', marginRight: '6px' }}>Calibration |</span>{calibration.name}
          </div>
          {calibNotes && <div style={{ fontSize: '12.5px', color: '#bbb', lineHeight: '1.5', fontWeight: 'bold' }}>{calibNotes}</div>}
        </div>
      )}

      {hide && (
        <div style={{ marginBottom: mod ? '16px' : '0' }}>
          <div style={{ fontSize: '14px', color: softBlue, fontWeight: 'bold', marginBottom: '6px' }}>
             <span style={{ color: '#666', marginRight: '6px' }}>Hides |</span>{hide}
          </div>
        </div>
      )}

      {mod && (
        <div>
          <div style={{ fontSize: '14px', color: softBlue, fontWeight: 'bold', marginBottom: '8px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <div><span style={{ color: '#666', marginRight: '6px' }}>Mod |</span>{mod.name}</div>
            
            {mod.suffix && (
              <span style={{ 
                backgroundColor: 'rgba(224, 108, 117, 0.15)', 
                color: softRed, 
                padding: '3px 8px', 
                borderRadius: '4px', 
                fontSize: '11px',
                border: `1px solid rgba(224, 108, 117, 0.3)`
              }}>
                {mod.suffix}
              </span>
            )}
          </div>
          {modNotes && <div style={{ fontSize: '12.5px', color: '#bbb', lineHeight: '1.5' }}>{modNotes}</div>}
        </div>
      )}

      {showFallback && (
        <div style={{ fontSize: '13px', color: '#666', fontStyle: 'italic' }}>No enhancements equipped.</div>
      )}
    </div>
  );
};

// ==========================================
// --- INVENTORY EQUIPMENT CARD ---
// ==========================================
const EquipmentCard = ({ mainItem, calibration, mod, isWeapon, isDeviant }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  if (!mainItem) return null;

  const handleMouseEnter = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    setIsHovered(true);
  };

  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      style={{
        backgroundColor: cardBg,
        border: `1px solid ${isHovered ? softBlue : borderColor}`,
        borderRadius: '4px',
        width: isWeapon ? '320px' : '140px',
        height: isWeapon ? '115px' : '140px',
        position: 'relative',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        boxShadow: isHovered ? '0 8px 20px rgba(93, 188, 210, 0.15)' : 'none',
        overflow: 'hidden' 
      }}
    >
      <div style={{ width: '100%', height: '100%' }}>
        <img 
          src={getImageUrl(mainItem.image)} 
          alt={mainItem.name} 
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: isWeapon ? 'fill' : (isDeviant ? 'contain' : 'cover'), 
            padding: isDeviant ? '25px' : '0',
            boxSizing: 'border-box',
            transform: isHovered ? 'scale(1.05)' : 'scale(1)', 
            transition: 'transform 0.2s ease'
          }} 
        />
      </div>

      {(!isDeviant || mainItem.notes) && (
        <div style={{ 
          position: 'absolute', bottom: '12px', left: '12px', width: '6px', height: '6px', 
          backgroundColor: (calibration || mod || mainItem.hide || mainItem.notes) ? softBlue : '#444', 
          transform: 'rotate(45deg)',
          zIndex: 3 
        }} />
      )}

      {isHovered && <HoverTooltip name={mainItem.name} hide={mainItem.hide} itemNotes={mainItem.notes} calibration={calibration} mod={mod} mousePos={mousePos} isDeviant={isDeviant} />}
    </div>
  );
};

export default function BuildsView() {
  const [selectedGun, setSelectedGun] = useState(null);
  const [selectedBuild, setSelectedBuild] = useState(null);
  const [isDashboardActive, setIsDashboardActive] = useState(false); 

  useEffect(() => {
    window.scrollTo(0, 0);
    const container = document.getElementById('builds-view-container');
    if (container) {
      let parent = container.parentElement;
      while (parent) {
        if (parent.scrollHeight > parent.clientHeight) {
          parent.scrollTop = 0;
          break;
        }
        parent = parent.parentElement;
      }
    }
  }, [selectedGun, selectedBuild, isDashboardActive]); 

  // ==========================================
  // VIEW 4: ADMIN DASHBOARD (DEV ONLY)
  // ==========================================
  if (isDashboardActive && import.meta.env.DEV) {
    return (
      <div id="builds-view-container" style={containerStyle}>
        
        {/* MATCHED SCHEDULER HEADER */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: softBlue, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', flex: 1 }}>
              <span style={{ fontSize: '24px' }}>🛠️</span> Admin Dashboard
            </h2>
            <BackButton onClick={() => setIsDashboardActive(false)} text="Close Dashboard" isCloseAction={true} />
          </div>
          <p style={{ color: '#aaa', margin: 0 }}>Create and generate new build loadouts here.</p>
        </div>

        <Suspense fallback={<div style={{ color: softBlue, textAlign: 'center', padding: '50px' }}>Loading Admin Dashboard...</div>}>
          <AdminDashboard />
        </Suspense>
      </div>
    );
  }

  // ==========================================
  // VIEW 3: DETAILED BUILD VIEW (Inventory Style UI)
  // ==========================================
  if (selectedBuild) {
    const eqWeapon = equipmentData.weapons.find(w => w.name === selectedGun.gunName);
    const mainGunData = { 
      name: selectedGun.gunName, 
      image: selectedGun.gunThumbnail || (eqWeapon ? eqWeapon.image : '') 
    };

    const sectionTitleStyle = { 
      fontSize: '18px', color: '#fff', margin: '0 0 15px 0', 
      display: 'flex', alignItems: 'center', gap: '8px', borderBottom: `1px dashed ${borderColor}`, paddingBottom: '10px'
    };

    const deviantsList = Array.isArray(selectedBuild.deviants) 
      ? selectedBuild.deviants 
      : (selectedBuild.deviants ? [selectedBuild.deviants] : []);

    return (
      <div id="builds-view-container" style={containerStyle}>
        
        {/* MATCHED SCHEDULER HEADER */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: softBlue, fontSize: '24px', flex: 1, wordBreak: 'break-word' }}>
              {selectedBuild.buildName}
            </h2>
            <BackButton onClick={() => setSelectedBuild(null)} text="Back to Variants" />
          </div>
          <p style={{ color: '#aaa', margin: 0 }}>Weapon, gear, and deviation loadout for this setup.</p>
        </div>

        {/* --- WEAPON SECTION --- */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={sectionTitleStyle}>
            <span style={{ color: softBlue, fontSize: '20px', fontWeight: 'bold' }}>|</span> Weapon
          </h3>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <EquipmentCard 
              mainItem={mainGunData} 
              calibration={selectedBuild.mainWeaponCalibration} 
              mod={selectedBuild.mainWeaponMod} 
              isWeapon={true}
            />
            {selectedBuild.secondaryWeapon && selectedBuild.secondaryWeapon.weapon && (
              <EquipmentCard 
                mainItem={selectedBuild.secondaryWeapon.weapon} 
                calibration={selectedBuild.secondaryWeapon.calibration} 
                mod={selectedBuild.secondaryWeapon.mod} 
                isWeapon={true}
              />
            )}
            {selectedBuild.meleeWeapon && selectedBuild.meleeWeapon.weapon && (
              <EquipmentCard 
                mainItem={selectedBuild.meleeWeapon.weapon} 
                calibration={selectedBuild.meleeWeapon.calibration} 
                mod={selectedBuild.meleeWeapon.mod} 
                isWeapon={true}
              />
            )}
          </div>
        </div>

        {/* --- GEAR SECTION --- */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={sectionTitleStyle}>
            <span style={{ color: softBlue, fontSize: '20px', fontWeight: 'bold' }}>|</span> Gear
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '15px' }}>
            {(() => {
              const armorOrder = ['Head', 'Mask', 'Top', 'Pants', 'Gloves', 'Shoes'];
              const sortedArmor = (selectedBuild.armorLoadout || []).slice().sort((a, b) => {
                const idxA = armorOrder.indexOf(a.armor?.category);
                const idxB = armorOrder.indexOf(b.armor?.category);
                return (idxA !== -1 ? idxA : 99) - (idxB !== -1 ? idxB : 99);
              });

              return sortedArmor.map((pair, i) => (
                <EquipmentCard 
                  key={i} 
                  mainItem={pair.armor} 
                  mod={pair.mod} 
                  isWeapon={false}
                />
              ));
            })()}
          </div>
        </div>

        {/* --- DEVIATION SECTION --- */}
        {deviantsList.length > 0 && (
          <div style={{ marginBottom: '40px' }}>
            <h3 style={sectionTitleStyle}>
              <span style={{ color: softBlue, fontSize: '20px', fontWeight: 'bold' }}>|</span> Deviants
            </h3>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              {deviantsList.map((dev, index) => (
                <EquipmentCard 
                  key={index}
                  mainItem={dev} 
                  isWeapon={false}
                  isDeviant={true} 
                />
              ))}
            </div>
          </div>
        )}

        {/* --- VIDEO GUIDE --- */}
        {selectedBuild.videoGuide && selectedBuild.videoGuide.url && (
          <div>
            <h3 style={sectionTitleStyle}>
              <span style={{ color: softBlue, fontSize: '20px', fontWeight: 'bold' }}>|</span> Video Guide
            </h3>
            <a href={selectedBuild.videoGuide.url} target="_blank" rel="noreferrer" style={{ display: 'block', textDecoration: 'none', width: 'fit-content' }}>
              <div style={{ backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '8px', overflow: 'hidden', width: '220px', transition: 'border-color 0.2s ease' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = softRed}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = borderColor}
              >
                {(() => {
                  let thumb = selectedBuild.videoGuide.thumbnail ? getImageUrl(selectedBuild.videoGuide.thumbnail) : null;
                  
                  if (!thumb && selectedBuild.videoGuide.url.includes('youtu')) {
                    const match = selectedBuild.videoGuide.url.match(/(?:v=|\/)([0-9A-Za-z_-]{11})/);
                    if (match && match[1]) {
                      thumb = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
                    }
                  }

                  return thumb ? (
                    <img 
                      src={thumb} 
                      alt="Video Thumbnail" 
                      style={{ width: '100%', height: '120px', objectFit: 'cover' }} 
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a24' }}>
                      <span style={{ fontSize: '40px', opacity: 0.5 }}>🎬</span>
                    </div>
                  );
                })()}
                <div style={{ padding: '10px', textAlign: 'center', backgroundColor: softRed, color: deepBg, fontSize: '13px', fontWeight: 'bold' }}>
                  ▶ Watch Guide
                </div>
              </div>
            </a>
          </div>
        )}

      </div>
    );
  }

  // ==========================================
  // VIEW 2: BUILDS FOR SELECTED GUN
  // ==========================================
  if (selectedGun) {
    return (
      <div id="builds-view-container" style={containerStyle}>
        
        {/* MATCHED SCHEDULER HEADER */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: softBlue, fontSize: '24px', flex: 1, wordBreak: 'break-word' }}>
              {selectedGun.gunName} Builds
            </h2>
            <BackButton onClick={() => setSelectedGun(null)} text="Back to Meta Builds" />
          </div>
          <p style={{ color: '#aaa', margin: 0 }}>Select a variant below to view the detailed setup.</p>
        </div>

        {selectedGun.builds.length === 0 ? (
          <p style={{ color: '#555', fontStyle: 'italic' }}>No builds currently available for this weapon.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {selectedGun.builds.map((build) => {
              const eqWeapon = equipmentData.weapons.find(w => w.name === selectedGun.gunName);
              const smartImage = build.thumbnail || selectedGun.gunThumbnail || (eqWeapon ? eqWeapon.image : '');

              return (
                <div 
                  key={build.id} 
                  onClick={() => setSelectedBuild(build)}
                  style={{ backgroundColor: cardBg, borderRadius: '8px', padding: '15px', cursor: 'pointer', border: `1px solid ${borderColor}`, transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = softBlue; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.15)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <img src={getImageUrl(smartImage)} alt={build.buildName} style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '4px', marginBottom: '15px', backgroundColor: deepBg }} />
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#fff' }}>{build.buildName}</h3>
                  <span style={{ color: softBlue, fontSize: '13px', fontWeight: 'bold' }}>View Setup →</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // VIEW 1: MAIN ARMORY GRID (List of Guns)
  // ==========================================
  return (
    <div id="builds-view-container" style={containerStyle}>
      
      {/* MATCHED SCHEDULER HEADER */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, color: softBlue, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', flex: 1 }}>
            <span style={{ fontSize: '24px' }}>⚔️</span> Meta Builds
          </h2>
          
          {import.meta.env.DEV && (
            <button 
              onClick={() => setIsDashboardActive(true)}
              style={{ backgroundColor: softBlue, color: deepBg, border: 'none', padding: '0 16px', height: '36px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', flexShrink: 0, whiteSpace: 'nowrap' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#4ca6b8'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.3)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = softBlue; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              🛠️ Open Admin Dashboard
            </button>
          )}
        </div>
        <p style={{ color: '#aaa', margin: 0 }}>Select a weapon below to view available builds.</p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {buildsData.map((gun, index) => (
          <div 
            key={index} 
            onClick={() => setSelectedGun(gun)}
            style={{ backgroundColor: cardBg, borderRadius: '8px', padding: '15px', cursor: 'pointer', border: `1px solid ${borderColor}`, transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = softBlue; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.15)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <img src={getImageUrl(gun.gunThumbnail)} alt={gun.gunName} style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '4px', marginBottom: '15px', backgroundColor: deepBg }} />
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