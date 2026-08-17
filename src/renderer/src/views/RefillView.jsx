const accentColor = '#4CAF50'; 
const cardStyle = { backgroundColor: '#1f1f27', padding: '20px', borderRadius: '8px', border: '1px solid #3b3b4f', marginBottom: '15px' };

export default function RefillView() {
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      <div style={cardStyle}>
        <h3 style={{ color: accentColor, marginTop: 0 }}>Refill Planner</h3>
        <p style={{ color: '#aaa', fontSize: '14px', margin: 0 }}>Calculate crude oil, acid, and stardust processing loops for automated defenses.</p>
      </div>
    </div>
  );
}