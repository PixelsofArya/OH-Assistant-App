import React, { useState, useEffect } from 'react';

// --- THEME STYLES ---
const softBlue = '#5dbcd2';
const softRed = '#e06c75';
const borderColor = '#2a2a35';
const cardBg = '#111118';
const deepBg = '#0b0b10';

const containerStyle = { padding: '25px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0', animation: 'fadeIn 0.3s ease' };

// ==========================================
// --- LOCAL DATABASE HELPERS (INDEXEDDB) ---
// ==========================================
const DB_NAME = 'GalleryAppDB';
const STORE_NAME = 'directoryStore';

const getDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e) => {
      e.target.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
};

const saveDirectoryHandle = async (handle) => {
  try {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(handle, 'savedGalleryDir');
  } catch (err) { console.error("Could not save to DB", err); }
};

const getDirectoryHandle = async () => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get('savedGalleryDir');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } catch (err) { return null; }
};

const clearDirectoryHandle = async () => {
  try {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete('savedGalleryDir');
  } catch (err) { console.error("Could not delete from DB", err); }
};

// ==========================================
// --- MAIN GALLERY COMPONENT ---
// ==========================================
export default function GalleryView() {
  const [images, setImages] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // States for folder persistence
  const [savedHandle, setSavedHandle] = useState(null);
  const [needsPermission, setNeedsPermission] = useState(false);

  // NEW: State for sorting A-Z vs Z-A
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'

  // Clean up object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => images.forEach(img => {
      if (img.url.startsWith('blob:')) URL.revokeObjectURL(img.url);
    });
  }, [images]);

  // Check database on startup to see if we have a saved folder
  useEffect(() => {
    const init = async () => {
      const handle = await getDirectoryHandle();
      if (handle) {
        setSavedHandle(handle);
        // Check if browser automatically granted permission
        const perm = await handle.queryPermission({ mode: 'read' });
        if (perm === 'granted') {
          processDirectoryHandle(handle);
        } else {
          setNeedsPermission(true);
        }
      }
    };
    init();
  }, []);

  // DYNAMIC CHECK: Allows any image 1000px or larger
  const checkDimensions = (url) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const isLargeEnough = img.width >= 1000 || img.height >= 1000;
        resolve(isLargeEnough);
      };
      img.onerror = () => resolve(false); 
      img.src = url;
    });
  };

  // Core function to read all files from the selected directory
  const processDirectoryHandle = async (dirHandle) => {
    setIsLoading(true);
    setImages([]); 
    
    try {
      const filePromises = [];
      for await (const entry of dirHandle.values()) {
        if (entry.kind === 'file') {
          filePromises.push(entry.getFile());
        }
      }

      const files = await Promise.all(filePromises);
      const imageFiles = files.filter(f => f.type.startsWith('image/'));

      const validImages = [];
      
      // Process dimensions asynchronously
      await Promise.all(imageFiles.map(async (file) => {
        const url = URL.createObjectURL(file);
        const isValid = await checkDimensions(url);
        
        if (isValid) {
          validImages.push({ name: file.name, type: file.type, file, url });
        } else {
          URL.revokeObjectURL(url); // Clean up memory immediately if excluded
        }
      }));

      // Set valid images without forcing a sort here, we do it dynamically on render
      setImages(validImages);

    } catch (err) {
      console.error("Error reading directory: ", err);
      alert("Failed to read the directory. The folder may have been moved or deleted.");
    }
    
    setIsLoading(false);
  };

  // Triggered when user selects a new folder natively
  const handleChooseFolder = async () => {
    try {
      const handle = await window.showDirectoryPicker();
      await saveDirectoryHandle(handle);
      setSavedHandle(handle);
      setNeedsPermission(false);
      
      processDirectoryHandle(handle);
    } catch (err) {
      // User cancelled picker, do nothing
    }
  };

  // Triggered when user clicks "Restore Access" on boot
  const handleRestoreAccess = async () => {
    if (!savedHandle) return;
    try {
      const perm = await savedHandle.requestPermission({ mode: 'read' });
      if (perm === 'granted') {
        setNeedsPermission(false);
        processDirectoryHandle(savedHandle);
      }
    } catch (err) { console.error("Permission denied"); }
  };

  const handleClearFolder = async () => {
    await clearDirectoryHandle();
    setSavedHandle(null);
    setImages([]);
    setNeedsPermission(false);
  };

  // Safe PNG Clipboard Copier (Forced Canvas Conversion)
  const copyToClipboard = async (imageObj, index) => {
    try {
      setCopiedIndex(index);
      setIsProcessing(true);

      const img = new Image();
      img.crossOrigin = "Anonymous"; 
      img.src = imageObj.url;
      
      await new Promise((resolve, reject) => { 
        img.onload = resolve; 
        img.onerror = reject;
      });
      
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      
      const blobToCopy = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));

      const clipboardItem = new ClipboardItem({ 'image/png': blobToCopy });
      await navigator.clipboard.write([clipboardItem]);

      setIsProcessing(false);
      setTimeout(() => setCopiedIndex(null), 2000);

    } catch (err) {
      console.error('Failed to copy image: ', err);
      alert('Failed to copy image. Your browser/app might not support this feature directly.');
      setIsProcessing(false);
      setCopiedIndex(null);
    }
  };

  // DYNAMIC SORTING: Sort Alphabetically A-Z or Z-A
  const sortedImages = [...images].sort((a, b) => {
    if (sortOrder === 'asc') {
      return a.name.localeCompare(b.name);
    } else {
      return b.name.localeCompare(a.name);
    }
  });

  return (
    <div style={containerStyle}>
      
      {/* PREMIUM SHARED HEADER */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '12px', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, color: softBlue, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '24px', flex: 1, lineHeight: '1.2' }}>
            <span style={{ fontSize: '24px' }}>🖼️</span>Gallery
          </h2>
          
          {/* DIRECT ACTION BUTTONS */}
          <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
            
            {/* Sort Toggle Button */}
            {savedHandle && images.length > 0 && (
              <button 
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                style={{ backgroundColor: 'transparent', color: softBlue, border: `1px solid ${borderColor}`, padding: '0 16px', height: '36px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(93, 188, 210, 0.1)'; e.currentTarget.style.borderColor = softBlue; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.borderColor = borderColor; }}
              >
                {sortOrder === 'asc' ? 'Oldest First' : ' Newest First'}
              </button>
            )}

            {savedHandle && (
              <button 
                onClick={handleClearFolder}
                style={{ backgroundColor: 'transparent', color: softRed, border: `1px solid ${softRed}`, padding: '0 16px', height: '36px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = softRed; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = softRed; }}
              >
                ✖ Clear
              </button>
            )}
            
            <button 
              onClick={handleChooseFolder}
              style={{ backgroundColor: softBlue, color: deepBg, border: 'none', padding: '0 16px', height: '36px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#4ca6b8'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(93, 188, 210, 0.3)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = softBlue; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              📁 {savedHandle ? 'Change Folder' : 'Choose Folder'}
            </button>
          </div>
        </div>
        <p style={{ color: '#aaa', margin: 0 }}>Select a folder to view images. Only high-resolution images (above 1000 pixels) are shown.</p>
      </div>

      {/* STATE 1: LOADING */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', color: softBlue }}>
          <span style={{ fontSize: '40px', marginBottom: '15px', animation: 'pulse 1.5s infinite' }}>⏳</span>
          <p style={{ margin: 0, fontWeight: 'bold' }}>Scanning & Filtering Images...</p>
        </div>
      ) 
      
      /* STATE 2: NEEDS PERMISSION ON BOOT */
      : needsPermission && savedHandle ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: cardBg, border: `1px dashed ${borderColor}`, borderRadius: '12px', padding: '60px 20px' }}>
          <span style={{ fontSize: '48px', marginBottom: '15px' }}>🔒</span>
          <h3 style={{ margin: '0 0 10px 0', color: '#fff' }}>Saved Folder Found</h3>
          <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: '#aaa', textAlign: 'center', maxWidth: '400px' }}>
            To protect your privacy, you must grant the app permission to read your saved gallery folder again.
          </p>
          <button 
            onClick={handleRestoreAccess}
            style={{ backgroundColor: softBlue, color: deepBg, border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: 'transform 0.1s' }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            Restore Folder Access
          </button>
        </div>
      ) 

      /* STATE 3: NO SOURCE CONFIGURED */
      : !savedHandle ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: cardBg, border: `1px dashed ${borderColor}`, borderRadius: '12px', padding: '60px 20px', color: '#555' }}>
          <span style={{ fontSize: '48px', marginBottom: '15px', opacity: 0.5 }}>📂</span>
          <p style={{ margin: 0, fontSize: '15px', color: '#888', fontWeight: 'bold' }}>No folder selected.</p>
          <p style={{ margin: '8px 0 0 0', fontSize: '13px', opacity: 0.7 }}>Click "Choose Folder" above to browse for images.</p>
        </div>
      ) 

      /* STATE 4: NO VALID IMAGES FOUND IN CONFIGURED SOURCE */
      : images.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: cardBg, border: `1px dashed ${borderColor}`, borderRadius: '12px', padding: '60px 20px', color: '#555' }}>
          <span style={{ fontSize: '48px', marginBottom: '15px', opacity: 0.5 }}>📭</span>
          <p style={{ margin: 0, fontSize: '15px', color: '#888', fontWeight: 'bold' }}>No valid images found in this folder.</p>
          <p style={{ margin: '8px 0 0 0', fontSize: '13px', opacity: 0.7 }}>Images smaller than 1000 pixels are automatically hidden.</p>
        </div>
      )
      
      /* STATE 5: LOADED GALLERY GRID */
      : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
          {sortedImages.map((img, index) => {
            const isCopied = copiedIndex === index;
            
            return (
              <div 
                key={index} 
                style={{ 
                  backgroundColor: cardBg, 
                  borderRadius: '8px', 
                  border: `1px solid ${isCopied ? softBlue : borderColor}`, 
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.2s ease',
                  boxShadow: isCopied ? '0 0 15px rgba(93, 188, 210, 0.2)' : 'none'
                }}
                onMouseEnter={(e) => { if(!isCopied) e.currentTarget.style.borderColor = softBlue; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                onMouseLeave={(e) => { if(!isCopied) e.currentTarget.style.borderColor = borderColor; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                {/* Image Preview */}
                <div style={{ width: '100%', height: '160px', backgroundColor: deepBg, position: 'relative' }}>
                  <img 
                    src={img.url} 
                    alt={img.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                  
                  {/* Floating Action Button Overlay */}
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', opacity: isCopied ? 1 : 0, transition: 'opacity 0.2s' }} 
                    onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                    onMouseLeave={(e) => !isCopied && (e.currentTarget.style.opacity = 0)}
                  >
                    <button 
                      onClick={() => copyToClipboard(img, index)}
                      disabled={isProcessing && !isCopied}
                      style={{
                        backgroundColor: isCopied ? softBlue : cardBg,
                        color: isCopied ? deepBg : softBlue,
                        border: `1px solid ${softBlue}`,
                        padding: '10px 20px',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        cursor: isProcessing && !isCopied ? 'wait' : 'pointer',
                        transform: isCopied ? 'scale(1.05)' : 'scale(1)',
                        transition: 'all 0.15s ease',
                        boxShadow: isCopied ? '0 5px 15px rgba(0,0,0,0.5)' : 'none',
                        fontSize: '13px'
                      }}
                      onMouseDown={(e) => !isCopied && (e.currentTarget.style.transform = 'scale(0.95)')}
                      onMouseUp={(e) => !isCopied && (e.currentTarget.style.transform = 'scale(1)')}
                    >
                      {isCopied ? '✓ Copied to Clipboard!' : '📋 Copy Image'}
                    </button>
                  </div>
                </div>

                {/* File Name Footer */}
                <div style={{ padding: '12px 15px', backgroundColor: cardBg }}>
                  <div style={{ 
                    color: '#ccc', 
                    fontSize: '12px', 
                    fontWeight: 'bold', 
                    whiteSpace: 'nowrap', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis' 
                  }}>
                    {img.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}