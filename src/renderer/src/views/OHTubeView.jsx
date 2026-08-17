import { useState, useEffect } from 'react';
import creators from '../data/creators'; 

export default function OHTubeView() {
  // 1. INSTANT LOAD: Check local cache before doing anything
  const [videos, setVideos] = useState(() => {
    const cachedData = localStorage.getItem('ohtube-cache');
    return cachedData ? JSON.parse(cachedData) : [];
  });
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchVideos = async (manualClick = false) => {
    setIsRefreshing(true);
    if (manualClick) setError(null); // Only show errors if user manually clicked refresh

    try {
      const fetchPromises = creators.map(async (creator) => {
        const rssUrl = encodeURIComponent(`https://www.youtube.com/feeds/videos.xml?channel_id=${creator.channelId}`);
        // Using /raw grabs the pure XML, bypassing the bug that caused your empty screen!
        const apiUrl = `https://api.allorigins.win/raw?url=${rssUrl}`;
        
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`Network error for ${creator.name}`);
        
        const xmlText = await response.text();
        
        // Natively parse the raw XML
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "text/xml");
        
        // 2. LATEST ONLY: Grabbing ONLY the very first <entry> (the newest video/short)
        const latestEntry = xmlDoc.querySelector("entry");
        if (!latestEntry) return null;

        const title = latestEntry.querySelector("title")?.textContent || "Unknown Title";
        const pubDate = latestEntry.querySelector("published")?.textContent || new Date().toISOString();
        const link = latestEntry.querySelector("link")?.getAttribute("href") || "";
        
        // Safely parse the YouTube Video ID
        const videoIdMatch = link.match(/(?:v=|shorts\/|youtu\.be\/)([-\w]{11})/);
        const videoId = videoIdMatch ? videoIdMatch[1] : null;

        return {
          title,
          link,
          pubDate,
          creatorName: creator.name,
          videoId,
          thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : ''
        };
      });

      // Wait for all fetches to finish, then filter out any that failed
      const results = await Promise.all(fetchPromises);
      const validVideos = results.filter(video => video !== null);
      
      // Sort the final list by who uploaded most recently
      validVideos.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
      
      // 3. UPDATE CACHE & STATE
      setVideos(validVideos);
      localStorage.setItem('ohtube-cache', JSON.stringify(validVideos));
      
    } catch (err) {
      console.error("OH Tube Fetch Error:", err);
      if (manualClick) {
        setError("Failed to sync latest videos. You are currently viewing cached data.");
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  // Run a silent background sync exactly once when the component mounts
  useEffect(() => {
    fetchVideos(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- STYLES ---
  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px'
  };

  const cardStyle = {
    backgroundColor: '#1f1f27',
    borderRadius: '8px',
    border: '1px solid #3b3b4f',
    overflow: 'hidden',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    textDecoration: 'none',
    color: 'inherit',
    display: 'flex',
    flexDirection: 'column'
  };

  const btnStyle = {
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    opacity: isRefreshing ? 0.7 : 1
  };

  return (
    <div style={{ padding: '25px', maxWidth: '1000px', margin: '0 auto' }}>
      
      <div style={headerStyle}>
        <div>
          <h2 style={{ margin: '0 0 5px 0', color: '#e0e0e0' }}>OH Tube</h2>
          <p style={{ margin: 0, color: '#aaa', fontSize: '14px' }}>Latest updates from your favorite creators</p>
        </div>
        <button 
          style={btnStyle} 
          onClick={() => fetchVideos(true)} 
          disabled={isRefreshing}
        >
          {isRefreshing ? 'Syncing...' : 'Refresh Feed'}
        </button>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(255, 82, 82, 0.1)', border: '1px solid #ff5252', padding: '15px', borderRadius: '8px', color: '#ff5252', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {videos.length === 0 && !isRefreshing ? (
        <p style={{ color: '#aaa', textAlign: 'center', marginTop: '50px' }}>No cached videos found. Click Refresh!</p>
      ) : (
        <div style={gridStyle}>
          {videos.map((video, index) => (
            <a 
              key={`${video.videoId || index}`} 
              href={video.link} 
              target="_blank" 
              rel="noopener noreferrer" 
              style={cardStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';
              }}
            >
              <img 
                src={video.thumbnail} 
                alt={video.title} 
                style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} 
              />
              <div style={{ padding: '15px' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#e0e0e0', fontSize: '14px', lineHeight: '1.4' }}>
                  {video.title.length > 55 ? `${video.title.substring(0, 55)}...` : video.title}
                </h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#888', fontSize: '12px' }}>
                  <span style={{ fontWeight: 'bold', color: '#4CAF50' }}>{video.creatorName}</span>
                  <span>{new Date(video.pubDate).toLocaleDateString()}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}