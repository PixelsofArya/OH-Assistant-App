import { useState } from 'react';

// 📦 IMPORT YOUR LOCAL JSON DATABASE HERE
import equipmentDatabase from '../../data/equipment.json';

// --- STYLES ---
const accentColor = '#4CAF50';
const borderColor = '#3b3b4f';
const inputStyle = { width: '100%', padding: '10px', marginBottom: '15px', backgroundColor: '#121212', border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', boxSizing: 'border-box' };
const sectionStyle = { backgroundColor: '#1a1a24', padding: '15px', borderRadius: '6px', border: `1px solid ${borderColor}`, marginBottom: '20px' };

const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http')) return imagePath;
  return `/images/${imagePath}`; 
};

const slotOptions = {
  weapons: ['Main', 'Secondary', 'Melee'],
  armor: ['Helmet', 'Mask', 'Top', 'Pants', 'Gloves', 'Boots'],
  mods: ['Main', 'Secondary', 'Melee', 'Helmet', 'Mask', 'Top', 'Pants', 'Gloves', 'Boots'],
  calibration: ['Main', 'Secondary', 'Melee']
};

export default function AdminDashboard() {
  const [gunData, setGunData] = useState({ gunName: '', category: 'SMG', gunThumbnail: '', builds: [] });
  const [draftBuild, setDraftBuild] = useState({ buildName: '', thumbnail: '', videoUrl: '', videoThumbnail: '', weapons: [], armor: [], mods: [], calibration: [] });
  
  const [activeTab, setActiveTab] = useState('weapons');
  const [selectedSlot, setSelectedSlot] = useState('Main'); 
  
  const [searchQuery, setSearchQuery] = useState('');
  const [customItemName, setCustomItemName] = useState('');
  const [itemDescription, setItemDescription] = useState('');

  // --- COMPACT JSON FORMATTER ---
  // This collapses the nested items so your JSON doesn't take up 500 lines
  const getCompactJSON = () => {
    let jsonString = JSON.stringify(gunData, null, 2);
    
    // Collapse Equipment Objects (weapons, armor, mods, calibs) into a single line
    jsonString = jsonString.replace(/\{\n\s+"name": ".*?",\n\s+"image": ".*?",\n\s+"slot": ".*?"(?:,\n\s+"description": ".*?")?\n\s+\}/g, (match) => {
      return match.replace(/\n\s+/g, ' ') + ' ';
    });

    // Collapse Video Guide Object into a single line
    jsonString = jsonString.replace(/\{\n\s+"url": ".*?",\n\s+"thumbnail": ".*?"\n\s+\}/g, (match) => {
      return match.replace(/\n\s+/g, ' ') + ' ';
    });

    return jsonString;
  };

  // --- HANDLERS ---
  const handleGunNameChange = (e) => {
    const newName = e.target.value;
    setGunData({ 
      ...gunData, gunName: newName,
      gunThumbnail: newName ? `Meta Builds/Guns/${newName.trim().replace(/\s+/g, '-')}.webp` : ''
    });
  };

  const handleGunCategoryChange = (e) => setGunData({ ...gunData, category: e.target.value });
  const handleGunThumbChange = (e) => setGunData({ ...gunData, gunThumbnail: e.target.value });
  const handleDraftChange = (e) => setDraftBuild({ ...draftBuild, [e.target.name]: e.target.value });

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedSlot(slotOptions[tab][0]); 
    setSearchQuery(''); 
  };

  const addFromGallery = (category, item) => {
    const finalName = customItemName.trim() !== '' ? customItemName.trim() : item.name;
    const payload = { name: finalName, image: item.image, slot: selectedSlot };
    if (itemDescription.trim() !== '') payload.description = itemDescription.trim();

    setDraftBuild({
      ...draftBuild,
      [category]: [...draftBuild[category], payload]
    });

    setCustomItemName('');
    setItemDescription('');
  };

  const removeItemFromDraft = (category, indexToRemove) => {
    setDraftBuild({
      ...draftBuild,
      [category]: draftBuild[category].filter((_, index) => index !== indexToRemove)
    });
  };

  const addBuildToGun = () => {
    if (!draftBuild.buildName) return alert("Please give the build a name first!");
    
    let finalVideoGuide = null;
    if (draftBuild.videoUrl) finalVideoGuide = { url: draftBuild.videoUrl, thumbnail: draftBuild.videoThumbnail };

    const finalBuildData = {
      id: `build-${Date.now()}`, buildName: draftBuild.buildName, thumbnail: draftBuild.thumbnail,
      weapons: draftBuild.weapons, armor: draftBuild.armor, mods: draftBuild.mods, calibration: draftBuild.calibration
    };
    if (finalVideoGuide) finalBuildData.videoGuide = finalVideoGuide;

    setGunData({ ...gunData, builds: [...gunData.builds, finalBuildData] });
    setDraftBuild({ buildName: '', thumbnail: '', videoUrl: '', videoThumbnail: '', weapons: [], armor: [], mods: [], calibration: [] });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getCompactJSON());
    alert('Compact JSON Copied to Clipboard!');
  };

  const currentItems = equipmentDatabase[activeTab] || [];
  const filteredItems = currentItems.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- RENDER ---
  return (
    <div style={{ padding: '25px', maxWidth: '1400px', margin: '0 auto', color: '#e0e0e0', display: 'flex', gap: '30px' }}>
      
      {/* LEFT COLUMN */}
      <div style={{ flex: 1.5, minWidth: '450px', backgroundColor: '#1f1f27', padding: '20px', borderRadius: '8px', border: `1px solid ${borderColor}`, overflowY: 'auto', maxHeight: '85vh' }}>
        <h2 style={{ margin: '0 0 20px 0', color: accentColor }}>🛠️ Local Build Generator</h2>
        
        {/* 1. TEXT INPUTS */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
          <div style={sectionStyle}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#fff' }}>1. Base Weapon Details</h3>
            <label style={{ fontSize: '12px', color: '#aaa' }}>Gun Name</label>
            <input value={gunData.gunName} onChange={handleGunNameChange} placeholder="e.g. PDW90" style={inputStyle} />
            <label style={{ fontSize: '12px', color: '#aaa' }}>Category</label>
            <select value={gunData.category} onChange={handleGunCategoryChange} style={inputStyle}>
              <option value="SMG">SMG</option><option value="Assault Rifle">Assault Rifle</option><option value="Sniper">Sniper</option>
              <option value="Shotgun">Shotgun</option><option value="Pistol">Pistol</option><option value="LMG">LMG</option><option value="Melee">Melee</option>
            </select>
            <label style={{ fontSize: '12px', color: '#aaa' }}>Gun Thumbnail Path</label>
            <input value={gunData.gunThumbnail} onChange={handleGunThumbChange} style={inputStyle} />
          </div>

          <div style={sectionStyle}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#fff' }}>2. Build Core</h3>
            <label style={{ fontSize: '12px', color: '#aaa' }}>Build Name</label>
            <input name="buildName" value={draftBuild.buildName} onChange={handleDraftChange} placeholder="e.g. 1HP Build" style={inputStyle} />
            <label style={{ fontSize: '12px', color: '#aaa' }}>Build Thumbnail Path</label>
            <input name="thumbnail" value={draftBuild.thumbnail} onChange={handleDraftChange} placeholder="Meta Builds/Builds/1hp.webp" style={inputStyle} />
            <label style={{ fontSize: '12px', color: '#aaa' }}>Video URL (Optional)</label>
            <input name="videoUrl" value={draftBuild.videoUrl} onChange={handleDraftChange} placeholder="https://youtube.com/..." style={{...inputStyle, marginBottom: 0}} />
          </div>
        </div>

        {/* 3. VISUAL GALLERY PICKER */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ fontSize: '14px', color: '#fff', borderBottom: `1px solid ${borderColor}`, paddingBottom: '5px' }}>3. Local Equipment Picker</h3>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            {['weapons', 'armor', 'mods', 'calibration'].map(tab => (
              <button 
                key={tab} 
                onClick={() => handleTabChange(tab)}
                style={{ 
                  flex: 1, padding: '10px', backgroundColor: activeTab === tab ? accentColor : '#2a2a35', 
                  color: activeTab === tab ? '#000' : '#fff', border: `1px solid ${borderColor}`, 
                  borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', textTransform: 'capitalize'
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
            <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', fontWeight: 'bold' }}>🔍 Search Items:</label>
              <input 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                placeholder={`Search in ${activeTab}...`}
                style={{ padding: '8px', backgroundColor: '#121212', border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', outline: 'none' }}
              />
            </div>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '12px', color: accentColor, fontWeight: 'bold' }}>🎯 Target Slot:</label>
              <select 
                value={selectedSlot} 
                onChange={(e) => setSelectedSlot(e.target.value)} 
                style={{ padding: '8px', backgroundColor: '#121212', border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', outline: 'none' }}
              >
                {slotOptions[activeTab].map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '15px', backgroundColor: '#2a2a35', padding: '15px', borderRadius: '6px', border: `1px dashed ${borderColor}` }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', fontWeight: 'bold' }}>Custom Mod/Item Name (Optional):</label>
              <input 
                value={customItemName} 
                onChange={(e) => setCustomItemName(e.target.value)} 
                placeholder="e.g. Fateful Strike"
                style={{ padding: '8px', backgroundColor: '#121212', border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', outline: 'none' }}
              />
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '12px', color: '#aaa', fontWeight: 'bold' }}>Calibration Note (Optional):</label>
              <input 
                value={itemDescription} 
                onChange={(e) => setItemDescription(e.target.value)} 
                placeholder="e.g. Heavy Style with Crit rate"
                style={{ padding: '8px', backgroundColor: '#121212', border: `1px solid ${borderColor}`, color: '#fff', borderRadius: '4px', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '15px', padding: '15px', backgroundColor: '#121212', borderRadius: '6px', border: `1px solid ${borderColor}`, minHeight: '150px', maxHeight: '250px', overflowY: 'auto' }}>
            {filteredItems.length === 0 ? (
               <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#555', padding: '20px' }}>No items found.</div>
            ) : (
              filteredItems.map((item, i) => (
                <div 
                  key={i} 
                  onClick={() => addFromGallery(activeTab, item)}
                  style={{ backgroundColor: '#1f1f27', border: `1px solid ${borderColor}`, borderRadius: '6px', padding: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', cursor: 'pointer', transition: '0.1s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = accentColor; e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.transform = 'scale(1)'; }}
                  title={`Click to add as [${selectedSlot}]`}
                >
                  <img src={getImageUrl(item.image)} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'contain', marginBottom: '8px' }} />
                  <span style={{ fontSize: '11px', color: '#fff', lineHeight: '1.2', fontWeight: 'bold' }}>{item.name}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={{ backgroundColor: '#121212', padding: '15px', borderRadius: '6px', border: `1px solid ${borderColor}`, marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: accentColor }}>👀 Currently in Draft</h3>
          {['weapons', 'armor', 'mods', 'calibration'].map(category => (
            draftBuild[category].length > 0 && (
              <div key={category} style={{ marginBottom: '10px' }}>
                <strong style={{ color: '#aaa', fontSize: '12px', textTransform: 'uppercase' }}>{category}:</strong>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '5px' }}>
                  {draftBuild[category].map((item, index) => (
                    <div 
                      key={index} onClick={() => removeItemFromDraft(category, index)}
                      style={{ backgroundColor: '#2a2a35', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', border: `1px solid ${borderColor}`, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '3px' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ color: accentColor }}>[{item.slot}]</span> <span>{item.name}</span>
                        <span style={{ color: '#ff4444', marginLeft: '4px', fontWeight: 'bold' }}>×</span>
                      </div>
                      {item.description && <span style={{ color: '#aaa', fontSize: '10px', fontStyle: 'italic' }}>Note: {item.description}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>

        <button onClick={addBuildToGun} style={{ backgroundColor: accentColor, color: '#000', border: 'none', width: '100%', padding: '12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
          💾 Finalize & Push to JSON
        </button>

      </div>

      {/* RIGHT COLUMN: LIVE JSON OUTPUT */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '18px' }}>Generated JSON</h2>
          <button onClick={copyToClipboard} style={{ backgroundColor: accentColor, color: '#000', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            📋 Copy JSON
          </button>
        </div>
        
        {/* Notice we are using getCompactJSON() here now! */}
        <pre style={{ flex: 1, backgroundColor: '#121212', border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '15px', overflowY: 'auto', margin: 0, color: '#4CAF50', fontSize: '13px', maxHeight: '85vh', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {getCompactJSON()}
        </pre>
      </div>

    </div>
  );
}