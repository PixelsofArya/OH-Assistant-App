import React, { useState } from 'react';
import equipmentData from '../../data/equipment.json'; 

// --- THEME STYLES ---
const softBlue = '#5dbcd2'; 
const softRed = '#e06c75';
const borderColor = '#2a2a35';
const cardBg = '#111118';
const deepBg = '#0b0b10';

const getImageUrl = (path) => path.startsWith('http') ? path : `/images/${path}`;

// ==========================================
// --- REUSABLE WIZARD COMPONENTS ---
// ==========================================
const VisualPicker = ({ items, onSelect, onCancel, onSkip, title }) => {
  const [searchQuery, setSearchQuery] = useState("");
  
  // Safe fallback just in case 'items' is ever undefined
  const safeItems = items || []; 
  
  const filteredItems = safeItems.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ backgroundColor: '#161620', padding: '20px', borderRadius: '12px', border: `1px solid ${softBlue}`, marginTop: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.6)', animation: 'fadeIn 0.2s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h4 style={{ color: '#fff', margin: 0, fontSize: '16px', letterSpacing: '1px' }}>{title}</h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {onSkip && (
            <button onClick={onSkip} style={{ background: 'transparent', color: softBlue, border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
              Skip ⏭
            </button>
          )}
          <button onClick={onCancel} style={{ background: 'transparent', color: softRed, border: 'none', cursor: 'pointer', fontSize: '24px', lineHeight: '1' }}>&times;</button>
        </div>
      </div>

      <input 
        placeholder="🔍 Search items..." 
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{ width: '100%', padding: '10px 12px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '6px', fontSize: '13px', marginBottom: '15px', boxSizing: 'border-box' }}
      />
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '12px', maxHeight: '300px', overflowY: 'auto', paddingRight: '5px' }}>
        {filteredItems.map((item, idx) => (
          <div 
            key={idx} 
            onClick={() => onSelect(item)} 
            style={{ 
              border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '8px', cursor: 'pointer', 
              textAlign: 'center', transition: 'all 0.2s', backgroundColor: deepBg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = softBlue; e.currentTarget.style.transform = 'translateY(-3px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            {item.image ? (
              <img src={getImageUrl(item.image)} alt={item.name} style={{ width: '100%', height: '55px', objectFit: 'contain', marginBottom: '8px' }} />
            ) : (
              <div style={{ height: '55px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', opacity: 0.3, marginBottom: '8px', color: softBlue }}>
                ✧
              </div>
            )}
            <div style={{ fontSize: '10px', color: '#ccc', fontWeight: 'bold', width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div style={{ color: '#555', fontSize: '12px', gridColumn: '1 / -1', textAlign: 'center', padding: '20px 0' }}>No items found.</div>
        )}
      </div>
    </div>
  );
};

const CustomDetailsStep = ({ title, defaultName, showSuffix, showHide, onConfirm, onCancel }) => {
  const [customName, setCustomName] = useState(defaultName || "");
  const [notes, setNotes] = useState("");
  const [suffix, setSuffix] = useState(""); 
  const [hide, setHide] = useState(""); 

  return (
    <div style={{ backgroundColor: '#161620', padding: '20px', borderRadius: '12px', border: `1px solid ${softBlue}`, marginTop: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.6)', animation: 'fadeIn 0.2s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h4 style={{ color: '#fff', margin: 0, fontSize: '16px', letterSpacing: '1px' }}>{title}</h4>
        <button onClick={onCancel} style={{ background: 'transparent', color: softRed, border: 'none', cursor: 'pointer', fontSize: '24px', lineHeight: '1' }}>&times;</button>
      </div>
      
      <label style={{ color: '#aaa', fontSize: '12px', display: 'block', marginBottom: '5px' }}>Custom Name (Override default)</label>
      <input 
        placeholder="Enter custom item name..." 
        value={customName} 
        onChange={(e) => setCustomName(e.target.value)} 
        style={{ width: '100%', padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px', marginBottom: '15px', boxSizing: 'border-box' }} 
      />

      {showSuffix && (
        <>
          <label style={{ color: '#aaa', fontSize: '12px', display: 'block', marginBottom: '5px' }}>Mod Suffix (Searchable)</label>
          <input 
            list="suffix-options"
            placeholder="Type to search suffixes..." 
            value={suffix} 
            onChange={(e) => setSuffix(e.target.value)} 
            style={{ width: '100%', padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px', marginBottom: '15px', boxSizing: 'border-box' }} 
          />
          <datalist id="suffix-options">
            {equipmentData.suffixes.map((s, idx) => (
              <option key={idx} value={s} />
            ))}
          </datalist>
        </>
      )}

      {showHide && (
        <>
          <label style={{ color: '#aaa', fontSize: '12px', display: 'block', marginBottom: '5px' }}>Armor Hide (Searchable)</label>
          <input 
            list="hide-options"
            placeholder="Type to search hides (e.g. Bear Skin)..." 
            value={hide} 
            onChange={(e) => setHide(e.target.value)} 
            style={{ width: '100%', padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px', marginBottom: '15px', boxSizing: 'border-box' }} 
          />
          <datalist id="hide-options">
            {equipmentData.hides.map((h, idx) => (
              <option key={idx} value={h} />
            ))}
          </datalist>
        </>
      )}

      <label style={{ color: '#aaa', fontSize: '12px', display: 'block', marginBottom: '5px' }}>Notes (Optional)</label>
      <input 
        placeholder="Enter notes (e.g., Double Crit Rate, Weakspot DMG...)" 
        value={notes} 
        onChange={(e) => setNotes(e.target.value)} 
        style={{ width: '100%', padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px', marginBottom: '20px', boxSizing: 'border-box' }} 
      />

      <button onClick={() => onConfirm({ customName: customName || defaultName, notes, suffix, hide })} style={{ width: '100%', padding: '10px', backgroundColor: softBlue, color: deepBg, border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>
        Confirm Details
      </button>
    </div>
  );
};

// ==========================================
// --- MAIN DASHBOARD COMPONENT ---
// ==========================================
export default function AdminDashboard() {
  const [weaponData, setWeaponData] = useState({
    gunName: "", category: "", gunThumbnail: "", builds: []
  });

  const [draftBuild, setDraftBuild] = useState({
    id: `build-${Date.now()}`, 
    buildName: "", 
    thumbnail: "", 
    videoGuideUrl: "", 
    videoGuideThumbnail: "", 
    mainWeaponCalibration: null, 
    mainWeaponMod: null, 
    secondaryWeapon: null, 
    meleeWeapon: null, 
    deviants: [], 
    armorLoadout: []
  });

  const [activeFlow, setActiveFlow] = useState(null); 
  const [copySuccess, setCopySuccess] = useState(false);

  const handleVideoUrlChange = (e) => {
    const url = e.target.value;
    let newThumbnail = draftBuild.videoGuideThumbnail;
    const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
    if (ytMatch && ytMatch[1]) {
      newThumbnail = `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
    }
    setDraftBuild({ ...draftBuild, videoGuideUrl: url, videoGuideThumbnail: newThumbnail });
  };

  const generateHybridJson = () => {
    const inlineObj = (obj) => {
      if (!obj) return 'null';
      return JSON.stringify(obj)
        .replace(/":"/g, '": "')
        .replace(/","/g, '", "')
        .replace(/^{"/, '{ "')
        .replace(/"}$/, '" }');
    };

    const rootProps = [];
    rootProps.push(`  "gunName": ${JSON.stringify(weaponData.gunName || "")}`);
    rootProps.push(`  "category": ${JSON.stringify(weaponData.category || "")}`);
    rootProps.push(`  "gunThumbnail": ${JSON.stringify(weaponData.gunThumbnail || "")}`);

    const buildStrings = weaponData.builds.map(build => {
      const buildProps = [];
      buildProps.push(`      "id": ${JSON.stringify(build.id)}`);
      buildProps.push(`      "buildName": ${JSON.stringify(build.buildName)}`);
      buildProps.push(`      "thumbnail": ${JSON.stringify(build.thumbnail)}`);
      
      if (build.videoGuide) buildProps.push(`      "videoGuide": ${inlineObj(build.videoGuide)}`);
      
      if (build.deviants && build.deviants.length > 0) {
        const deviantStrings = build.deviants.map(dev => `        ${inlineObj(dev)}`);
        buildProps.push(`      "deviants": [\n${deviantStrings.join(',\n')}\n      ]`);
      }
      
      if (build.mainWeaponCalibration) buildProps.push(`      "mainWeaponCalibration": ${inlineObj(build.mainWeaponCalibration)}`);
      if (build.mainWeaponMod) buildProps.push(`      "mainWeaponMod": ${inlineObj(build.mainWeaponMod)}`);
      
      if (build.secondaryWeapon) {
        const secProps = [];
        if (build.secondaryWeapon.weapon) secProps.push(`        "weapon": ${inlineObj(build.secondaryWeapon.weapon)}`);
        if (build.secondaryWeapon.calibration) secProps.push(`        "calibration": ${inlineObj(build.secondaryWeapon.calibration)}`);
        if (build.secondaryWeapon.mod) secProps.push(`        "mod": ${inlineObj(build.secondaryWeapon.mod)}`);
        if (secProps.length > 0) {
          buildProps.push(`      "secondaryWeapon": {\n${secProps.join(',\n')}\n      }`);
        }
      }

      if (build.meleeWeapon) {
        const meleeProps = [];
        if (build.meleeWeapon.weapon) meleeProps.push(`        "weapon": ${inlineObj(build.meleeWeapon.weapon)}`);
        if (build.meleeWeapon.calibration) meleeProps.push(`        "calibration": ${inlineObj(build.meleeWeapon.calibration)}`);
        if (build.meleeWeapon.mod) meleeProps.push(`        "mod": ${inlineObj(build.meleeWeapon.mod)}`);
        if (meleeProps.length > 0) {
          buildProps.push(`      "meleeWeapon": {\n${meleeProps.join(',\n')}\n      }`);
        }
      }
      
      if (build.armorLoadout && build.armorLoadout.length > 0) {
        const armorPairs = build.armorLoadout.map(pair => {
          const p = [];
          if (pair.armor) p.push(`"armor": ${inlineObj(pair.armor)}`);
          if (pair.mod) p.push(`"mod": ${inlineObj(pair.mod)}`);
          return `        { ${p.join(', ')} }`;
        });
        buildProps.push(`      "armorLoadout": [\n${armorPairs.join(',\n')}\n      ]`);
      }
      
      return `    {\n${buildProps.join(',\n')}\n    }`;
    });

    rootProps.push(`  "builds": [\n${buildStrings.join(',\n')}\n  ]`);
    return `{\n${rootProps.join(',\n')}\n}`;
  };

  const formattedOutput = generateHybridJson();

  const handleCopyJson = () => {
    navigator.clipboard.writeText(formattedOutput);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const saveDraftToMain = () => {
    if(!draftBuild.buildName) return alert("Please enter a Build Name first!");
    
    const finalBuild = { ...draftBuild };
    delete finalBuild.videoGuideUrl;
    delete finalBuild.videoGuideThumbnail;
    
    if (draftBuild.videoGuideUrl) {
      finalBuild.videoGuide = {
        url: draftBuild.videoGuideUrl,
        thumbnail: draftBuild.videoGuideThumbnail || ""
      };
    }
    
    setWeaponData({ ...weaponData, builds: [...weaponData.builds, finalBuild] });
    
    setDraftBuild({ 
      id: `build-${Date.now()}`, buildName: "", thumbnail: "", videoGuideUrl: "", videoGuideThumbnail: "", 
      mainWeaponCalibration: null, mainWeaponMod: null, secondaryWeapon: null, meleeWeapon: null, deviants: [], armorLoadout: [] 
    });
  };

  // --- WIZARD RENDERER LOGIC ---
  let activeComponent = null;

  if (activeFlow?.flow === 'base-gun') {
    activeComponent = <VisualPicker title="Select Base Weapon" items={equipmentData.weapons} onSelect={(w) => { 
      setWeaponData({ ...weaponData, gunName: w.name, gunThumbnail: w.image, category: w.category || "" }); 
      setActiveFlow(null); 
    }} onCancel={() => setActiveFlow(null)} />;
  } 
  else if (activeFlow?.flow === 'main-calib') {
    if (activeFlow.step === 1) {
      activeComponent = <VisualPicker title={`Step 1: Calibration Style`} items={equipmentData.calibration} onSelect={(c) => setActiveFlow({ flow: 'main-calib', step: 2, tempCalib: c })} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 2) {
      activeComponent = <CustomDetailsStep title={`Step 2: Calibration Details`} defaultName={activeFlow.tempCalib.name} onConfirm={(details) => { setDraftBuild({...draftBuild, mainWeaponCalibration: { ...activeFlow.tempCalib, name: details.customName, notes: details.notes }}); setActiveFlow(null); }} onCancel={() => setActiveFlow(null)} />;
    }
  } 
  else if (activeFlow?.flow === 'main-mod') {
    if (activeFlow.step === 1) {
      activeComponent = <VisualPicker title={`Step 1: Main Weapon Mod`} items={equipmentData.mods} onSelect={(m) => setActiveFlow({ flow: 'main-mod', step: 2, tempMod: m })} 
        onSkip={() => { 
          setDraftBuild({...draftBuild, mainWeaponMod: { name: "Any mod you prefer" } }); 
          setActiveFlow(null); 
        }}
        onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 2) {
      activeComponent = <CustomDetailsStep title={`Step 2: Mod Details`} defaultName={activeFlow.tempMod.name} showSuffix={true} onConfirm={(details) => { 
        const newMod = { ...activeFlow.tempMod, name: details.customName, notes: details.notes };
        if (details.suffix) newMod.suffix = details.suffix;
        setDraftBuild({...draftBuild, mainWeaponMod: newMod }); 
        setActiveFlow(null); 
      }} onCancel={() => setActiveFlow(null)} />;
    }
  }
  else if (activeFlow?.flow === 'sec-weapon') {
    if (activeFlow.step === 1) {
      activeComponent = <VisualPicker title="Step 1: Select Secondary Weapon" items={equipmentData.weapons} onSelect={(w) => setActiveFlow({ flow: 'sec-weapon', step: 2, tempWeapon: w })} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 2) {
      activeComponent = <VisualPicker title={`Step 2: Calibration for ${activeFlow.tempWeapon.name}`} items={equipmentData.calibration} onSelect={(c) => setActiveFlow({ flow: 'sec-weapon', step: 3, tempWeapon: activeFlow.tempWeapon, tempCalib: c })} 
        onSkip={() => setActiveFlow({ flow: 'sec-weapon', step: 4, tempWeapon: activeFlow.tempWeapon, tempCalib: null })}
        onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 3) {
      activeComponent = <CustomDetailsStep title={`Step 3: Calibration Details`} defaultName={activeFlow.tempCalib.name} onConfirm={(details) => setActiveFlow({ flow: 'sec-weapon', step: 4, tempWeapon: activeFlow.tempWeapon, tempCalib: { ...activeFlow.tempCalib, name: details.customName, notes: details.notes } })} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 4) {
      activeComponent = <VisualPicker title={`Step 4: Mod for ${activeFlow.tempWeapon.name}`} items={equipmentData.mods} onSelect={(m) => setActiveFlow({ flow: 'sec-weapon', step: 5, tempWeapon: activeFlow.tempWeapon, tempCalib: activeFlow.tempCalib, tempMod: m })} 
        onSkip={() => { 
          setDraftBuild({...draftBuild, secondaryWeapon: { weapon: activeFlow.tempWeapon, calibration: activeFlow.tempCalib, mod: { name: "Any mod you prefer" } } }); 
          setActiveFlow(null); 
        }} 
        onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 5) {
      activeComponent = <CustomDetailsStep title={`Step 5: Mod Details`} defaultName={activeFlow.tempMod.name} showSuffix={true} onConfirm={(details) => { 
        const newMod = { ...activeFlow.tempMod, name: details.customName, notes: details.notes };
        if (details.suffix) newMod.suffix = details.suffix;
        setDraftBuild({...draftBuild, secondaryWeapon: { weapon: activeFlow.tempWeapon, calibration: activeFlow.tempCalib, mod: newMod } }); 
        setActiveFlow(null); 
      }} onCancel={() => setActiveFlow(null)} />;
    }
  } 
  else if (activeFlow?.flow === 'melee-weapon') {
    if (activeFlow.step === 1) {
      activeComponent = <VisualPicker title="Step 1: Select Melee Weapon" items={equipmentData.weapons} onSelect={(w) => setActiveFlow({ flow: 'melee-weapon', step: 2, tempWeapon: w })} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 2) {
      activeComponent = <VisualPicker title={`Step 2: Calibration for ${activeFlow.tempWeapon.name}`} items={equipmentData.calibration} onSelect={(c) => setActiveFlow({ flow: 'melee-weapon', step: 3, tempWeapon: activeFlow.tempWeapon, tempCalib: c })} 
        onSkip={() => setActiveFlow({ flow: 'melee-weapon', step: 4, tempWeapon: activeFlow.tempWeapon, tempCalib: null })} 
        onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 3) {
      activeComponent = <CustomDetailsStep title={`Step 3: Calibration Details`} defaultName={activeFlow.tempCalib.name} onConfirm={(details) => setActiveFlow({ flow: 'melee-weapon', step: 4, tempWeapon: activeFlow.tempWeapon, tempCalib: { ...activeFlow.tempCalib, name: details.customName, notes: details.notes } })} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 4) {
      activeComponent = <VisualPicker title={`Step 4: Mod for ${activeFlow.tempWeapon.name}`} items={equipmentData.mods} onSelect={(m) => setActiveFlow({ flow: 'melee-weapon', step: 5, tempWeapon: activeFlow.tempWeapon, tempCalib: activeFlow.tempCalib, tempMod: m })} 
        onSkip={() => { 
          setDraftBuild({...draftBuild, meleeWeapon: { weapon: activeFlow.tempWeapon, calibration: activeFlow.tempCalib, mod: { name: "Any mod you prefer" } } }); 
          setActiveFlow(null); 
        }} 
        onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 5) {
      activeComponent = <CustomDetailsStep title={`Step 5: Mod Details`} defaultName={activeFlow.tempMod.name} showSuffix={true} onConfirm={(details) => { 
        const newMod = { ...activeFlow.tempMod, name: details.customName, notes: details.notes };
        if (details.suffix) newMod.suffix = details.suffix;
        setDraftBuild({...draftBuild, meleeWeapon: { weapon: activeFlow.tempWeapon, calibration: activeFlow.tempCalib, mod: newMod } }); 
        setActiveFlow(null); 
      }} onCancel={() => setActiveFlow(null)} />;
    }
  }
  else if (activeFlow?.flow === 'armor-mod') {
    if (activeFlow.step === 1) {
      const filteredArmor = equipmentData.armor.filter(a => a.category === activeFlow.category);
      activeComponent = <VisualPicker title={`Step 1: Select ${activeFlow.category} Armor`} items={filteredArmor} onSelect={(a) => setActiveFlow({ flow: 'armor-mod', category: activeFlow.category, step: 2, tempArmor: a })} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 2) {
      activeComponent = <CustomDetailsStep title={`Step 2: ${activeFlow.category} Details (Hide)`} defaultName={activeFlow.tempArmor.name} showHide={true} onConfirm={(details) => { 
        const newArmor = { ...activeFlow.tempArmor, name: details.customName, notes: details.notes };
        // FIX: Inject "Any Hide" if the user leaves the hide field completely blank!
        newArmor.hide = details.hide ? details.hide : "Any hide you prefer";
        setActiveFlow({ flow: 'armor-mod', category: activeFlow.category, step: 3, tempArmor: newArmor }); 
      }} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 3) {
      activeComponent = <VisualPicker title={`Step 3: Mod for ${activeFlow.tempArmor.name}`} items={equipmentData.mods} onSelect={(m) => setActiveFlow({ flow: 'armor-mod', category: activeFlow.category, step: 4, tempArmor: activeFlow.tempArmor, tempMod: m })} 
        onSkip={() => { 
          setDraftBuild({...draftBuild, armorLoadout: [...draftBuild.armorLoadout, { armor: activeFlow.tempArmor, mod: { name: "Any mod you prefer" } }]}); 
          setActiveFlow(null); 
        }}
        onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 4) {
      activeComponent = <CustomDetailsStep title={`Step 4: Mod Details`} defaultName={activeFlow.tempMod.name} showSuffix={true} onConfirm={(details) => { 
        const newMod = { ...activeFlow.tempMod, name: details.customName, notes: details.notes };
        if (details.suffix) newMod.suffix = details.suffix;
        setDraftBuild({...draftBuild, armorLoadout: [...draftBuild.armorLoadout, { armor: activeFlow.tempArmor, mod: newMod }]}); 
        setActiveFlow(null); 
      }} onCancel={() => setActiveFlow(null)} />;
    }
  }
  else if (activeFlow?.flow === 'deviants') {
    if (activeFlow.step === 1) {
      activeComponent = <VisualPicker title="Step 1: Select Deviant" items={equipmentData.deviants || equipmentData.deviations || []} onSelect={(d) => setActiveFlow({ flow: 'deviants', step: 2, tempDev: d })} onCancel={() => setActiveFlow(null)} />;
    } else if (activeFlow.step === 2) {
      activeComponent = <CustomDetailsStep title={`Step 2: Deviant Details`} defaultName={activeFlow.tempDev.name} onConfirm={(details) => { 
        setDraftBuild({
          ...draftBuild, 
          deviants: [...(draftBuild.deviants || []), { ...activeFlow.tempDev, name: details.customName, notes: details.notes }]
        }); 
        setActiveFlow(null); 
      }} onCancel={() => setActiveFlow(null)} />;
    }
  }

  // --- DYNAMIC ITEM BADGE ---
  const ItemBadge = ({ title, items, notesList, onRemove }) => {
    const validItems = items.filter(Boolean);
    const validNotes = notesList ? notesList.filter(Boolean) : [];

    return (
      <div style={{ display: 'flex', alignItems: 'stretch', backgroundColor: cardBg, border: `1px solid ${borderColor}`, borderRadius: '6px', overflow: 'hidden', width: 'fit-content', marginBottom: '8px' }}>
        <div style={{ padding: '6px 10px', backgroundColor: deepBg, borderRight: `1px solid ${borderColor}`, fontSize: '11px', color: '#888', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>{title}</div>
        
        {validItems.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && <div style={{ color: softBlue, fontSize: '12px', display: 'flex', alignItems: 'center' }}>+</div>}
            <div style={{ padding: '6px 8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#fff' }}>
              {item.image && <img src={getImageUrl(item.image)} style={{ height: '20px', width: '20px', objectFit: 'contain' }} alt="" />}
              {item.name} 
              {item.suffix && <span style={{ color: softRed, marginLeft: '3px' }}>({item.suffix})</span>}
              {item.hide && <span style={{ color: softBlue, marginLeft: '3px' }}>[{item.hide}]</span>}
            </div>
          </React.Fragment>
        ))}

        {validNotes.map((note, i) => (
          <div key={`note-${i}`} style={{ padding: '4px 12px', fontSize: '11px', color: softBlue, borderLeft: `1px dashed ${borderColor}`, display: 'flex', alignItems: 'center', backgroundColor: '#13131a' }}>
            {note}
          </div>
        ))}

        <button onClick={onRemove} style={{ padding: '0 12px', background: softRed, border: 'none', color: deepBg, cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', display: 'flex', alignItems: 'center' }}>&times;</button>
      </div>
    );
  };

  const btnStyle = { padding: '8px', backgroundColor: cardBg, color: '#fff', border: `1px solid ${borderColor}`, borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' };

  return (
    <div style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}`, borderRadius: '12px', padding: '25px', display: 'flex', gap: '25px' }}>
      <div style={{ flex: '1.2' }}>
        <h2 style={{ margin: '0 0 5px 0', color: '#fff' }}>🛠️ Weapon JSON Generator</h2>
        
        <div style={{ backgroundColor: deepBg, padding: '15px', borderRadius: '8px', border: `1px solid ${borderColor}`, marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 15px 0', color: softBlue }}>1. Base Weapon Info</h3>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
            {weaponData.gunThumbnail ? (
              <img src={getImageUrl(weaponData.gunThumbnail)} alt="Gun" style={{ width: '120px', height: '80px', objectFit: 'contain', border: `1px solid ${borderColor}`, borderRadius: '6px', backgroundColor: cardBg }} />
            ) : (
              <div style={{ width: '120px', height: '80px', border: `1px dashed ${borderColor}`, borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: '12px' }}>No Gun Selected</div>
            )}
            <div style={{ flex: 1 }}>
              <button onClick={() => setActiveFlow({ flow: 'base-gun' })} style={{ backgroundColor: softBlue, color: deepBg, border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', width: '100%', marginBottom: '10px' }}>
                Choose Base Weapon
              </button>
              <input 
                placeholder="Weapon Category (e.g. SMG, Shotgun)" 
                value={weaponData.category} onChange={(e) => setWeaponData({...weaponData, category: e.target.value})}
                style={{ width: '100%', padding: '8px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box' }} 
              />
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: deepBg, padding: '15px', borderRadius: '8px', border: `1px solid ${borderColor}` }}>
          <h3 style={{ margin: '0 0 15px 0', color: softBlue }}>2. Draft a Build Configuration</h3>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <input placeholder="Build Name (e.g. 1HP Shrapnel)" value={draftBuild.buildName} onChange={(e) => setDraftBuild({...draftBuild, buildName: e.target.value})} style={{ flex: 1, padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px' }} />
            <input placeholder="Thumbnail Image Path" value={draftBuild.thumbnail} onChange={(e) => setDraftBuild({...draftBuild, thumbnail: e.target.value})} style={{ flex: 1, padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px' }} />
          </div>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <input 
              placeholder="Video Guide URL (Paste YouTube link to auto-fill thumbnail!)" 
              value={draftBuild.videoGuideUrl} 
              onChange={handleVideoUrlChange} 
              style={{ flex: 1, padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px' }} 
            />
            <input 
              placeholder="Video Guide Thumbnail Path" 
              value={draftBuild.videoGuideThumbnail} 
              onChange={(e) => setDraftBuild({...draftBuild, videoGuideThumbnail: e.target.value})} 
              style={{ flex: 1, padding: '10px', backgroundColor: cardBg, border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', fontSize: '13px' }} 
            />
          </div>

          <h4 style={{ color: softBlue, margin: '15px 0 10px 0', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>Weapons & Deviants</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '10px' }}>
            <button onClick={() => setActiveFlow({ flow: 'main-calib', step: 1 })} style={btnStyle}>+ Main Calib</button>
            <button onClick={() => setActiveFlow({ flow: 'main-mod', step: 1 })} style={btnStyle}>+ Main Mod</button>
            <button onClick={() => setActiveFlow({ flow: 'sec-weapon', step: 1 })} style={btnStyle}>+ Sec. Setup</button>
            <button onClick={() => setActiveFlow({ flow: 'melee-weapon', step: 1 })} style={btnStyle}>+ Melee Setup</button>
            <button onClick={() => setActiveFlow({ flow: 'deviants', step: 1 })} style={btnStyle}>+ Deviant</button>
          </div>

          <h4 style={{ color: softBlue, margin: '15px 0 10px 0', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>Armor Loadout</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '15px' }}>
            <button onClick={() => setActiveFlow({ flow: 'armor-mod', category: 'Head', step: 1 })} style={btnStyle}>+ Head</button>
            <button onClick={() => setActiveFlow({ flow: 'armor-mod', category: 'Mask', step: 1 })} style={btnStyle}>+ Mask</button>
            <button onClick={() => setActiveFlow({ flow: 'armor-mod', category: 'Top', step: 1 })} style={btnStyle}>+ Top</button>
            <button onClick={() => setActiveFlow({ flow: 'armor-mod', category: 'Pants', step: 1 })} style={btnStyle}>+ Pants</button>
            <button onClick={() => setActiveFlow({ flow: 'armor-mod', category: 'Gloves', step: 1 })} style={btnStyle}>+ Gloves</button>
            <button onClick={() => setActiveFlow({ flow: 'armor-mod', category: 'Shoes', step: 1 })} style={btnStyle}>+ Shoes</button>
          </div>

          {activeComponent}

          <div style={{ marginTop: '15px' }}>
            {(draftBuild.deviants || []).map((dev, idx) => (
              <ItemBadge 
                key={`dev-${idx}`} 
                title="Deviant" 
                items={[dev]} 
                notesList={[dev.notes]} 
                onRemove={() => setDraftBuild({ ...draftBuild, deviants: draftBuild.deviants.filter((_, i) => i !== idx) })} 
              />
            ))}
            
            {draftBuild.mainWeaponCalibration && (
              <ItemBadge title="Main Calib" items={[draftBuild.mainWeaponCalibration]} notesList={[draftBuild.mainWeaponCalibration.notes]} onRemove={() => setDraftBuild({...draftBuild, mainWeaponCalibration: null})} />
            )}
            
            {draftBuild.mainWeaponMod && (
              <ItemBadge title="Main Mod" items={[draftBuild.mainWeaponMod]} notesList={[draftBuild.mainWeaponMod.notes]} onRemove={() => setDraftBuild({...draftBuild, mainWeaponMod: null})} />
            )}
            
            {draftBuild.secondaryWeapon && (
              <ItemBadge 
                title="Sec. Weapon" 
                items={[draftBuild.secondaryWeapon.weapon, draftBuild.secondaryWeapon.calibration, draftBuild.secondaryWeapon.mod]} 
                notesList={[draftBuild.secondaryWeapon.calibration?.notes, draftBuild.secondaryWeapon.mod?.notes]} 
                onRemove={() => setDraftBuild({...draftBuild, secondaryWeapon: null})} 
              />
            )}

            {draftBuild.meleeWeapon && (
              <ItemBadge 
                title="Melee" 
                items={[draftBuild.meleeWeapon.weapon, draftBuild.meleeWeapon.calibration, draftBuild.meleeWeapon.mod]} 
                notesList={[draftBuild.meleeWeapon.calibration?.notes, draftBuild.meleeWeapon.mod?.notes]} 
                onRemove={() => setDraftBuild({...draftBuild, meleeWeapon: null})} 
              />
            )}
            
            {draftBuild.armorLoadout.map((pair, idx) => (
              <ItemBadge 
                key={idx} 
                title={pair.armor.category || "Armor"} 
                items={[pair.armor, pair.mod]} 
                notesList={[pair.armor?.notes, pair.mod?.notes]} 
                onRemove={() => setDraftBuild({ ...draftBuild, armorLoadout: draftBuild.armorLoadout.filter((_, i) => i !== idx) })} 
              />
            ))}
          </div>

          <button 
            onClick={saveDraftToMain}
            style={{ width: '100%', padding: '12px', backgroundColor: softBlue, color: deepBg, border: 'none', borderRadius: '6px', fontWeight: 'bold', marginTop: '15px', cursor: 'pointer' }}
          >
            Save Draft to Weapon Array ↓
          </button>
        </div>
      </div>

      <div style={{ flex: '1', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3 style={{ color: softBlue, margin: 0 }}>Final JSON Output</h3>
          <button onClick={handleCopyJson} style={{ backgroundColor: copySuccess ? '#4caf50' : cardBg, color: '#fff', border: `1px solid ${borderColor}`, padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            {copySuccess ? '✓ Copied!' : '📋 Copy Clean JSON'}
          </button>
        </div>
        
        <div style={{ flex: 1, backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '15px', overflowY: 'auto' }}>
          <pre style={{ color: '#a5d6ff', fontSize: '11px', margin: 0, whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'Consolas, monospace' }}>
            {formattedOutput}
          </pre>
        </div>
      </div>
    </div>
  );
}