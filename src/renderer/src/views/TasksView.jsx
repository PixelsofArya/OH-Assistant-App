import { useState, useEffect } from 'react';

const softBlue = '#5dbcd2'; 
const softRed = '#e06c75';
const cardBg = '#111118';
const deepBg = '#0b0b10';
const borderColor = '#2a2a35';

const cardStyle = { 
  backgroundColor: cardBg, 
  padding: '24px', 
  borderRadius: '8px', 
  border: `1px solid ${borderColor}`, 
  marginBottom: '15px' 
};

export default function TasksView() {
  // --- TAB STATE ---
  const [activeTab, setActiveTab] = useState('tasks');

  // --- TASKS STATE ---
  const [newTaskText, setNewTaskText] = useState('');
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('oh-assistant-tasks');
    if (savedTasks) return JSON.parse(savedTasks);
    return []; 
  });

  // --- NOTES STATE ---
  const [noteText, setNoteText] = useState(() => {
    return localStorage.getItem('oh-assistant-notes') || '';
  });
  // NEW: State to handle custom clear confirmation without freezing
  const [confirmClearNotes, setConfirmClearNotes] = useState(false);

  // --- QUICK COPY STATE ---
  const [newSnippetText, setNewSnippetText] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [snippets, setSnippets] = useState(() => {
    const savedSnippets = localStorage.getItem('oh-assistant-quick-copy');
    if (savedSnippets) return JSON.parse(savedSnippets);
    return [];
  });

  // --- AUTO-SAVERS ---
  useEffect(() => {
    localStorage.setItem('oh-assistant-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('oh-assistant-notes', noteText);
  }, [noteText]);

  useEffect(() => {
    localStorage.setItem('oh-assistant-quick-copy', JSON.stringify(snippets));
  }, [snippets]);

  // --- TASK ACTIONS ---
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTaskText.trim(), completed: false }]);
    setNewTaskText('');
  };

  const toggleTask = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const deleteTask = (id) => setTasks(tasks.filter(t => t.id !== id));

  // --- QUICK COPY ACTIONS ---
  const handleAddSnippet = (e) => {
    e.preventDefault();
    if (!newSnippetText.trim()) return;
    setSnippets([...snippets, { id: Date.now(), text: newSnippetText.trim() }]);
    setNewSnippetText('');
  };

  const deleteSnippet = (id) => setSnippets(snippets.filter(s => s.id !== id));
  
  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(id);
      setTimeout(() => setCopiedIndex(null), 2000);
    }).catch(err => console.error('Copy failed: ', err));
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
      <div style={cardStyle}>
        
        {/* INTERNAL TABS */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', backgroundColor: deepBg, padding: '6px', borderRadius: '8px', border: `1px solid ${borderColor}` }}>
          <button
            onClick={() => setActiveTab("tasks")}
            style={{ flex: 1, padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: activeTab === "tasks" ? 'rgba(93, 188, 210, 0.15)' : 'transparent', color: activeTab === "tasks" ? softBlue : '#888', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onMouseEnter={(e) => activeTab !== 'tasks' && (e.currentTarget.style.color = '#fff')}
            onMouseLeave={(e) => activeTab !== 'tasks' && (e.currentTarget.style.color = '#888')}
          >
            <span>📋</span> Checklist
          </button>
          <button
            onClick={() => { setActiveTab("notes"); setConfirmClearNotes(false); }}
            style={{ flex: 1, padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: activeTab === "notes" ? 'rgba(93, 188, 210, 0.15)' : 'transparent', color: activeTab === "notes" ? softBlue : '#888', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onMouseEnter={(e) => activeTab !== 'notes' && (e.currentTarget.style.color = '#fff')}
            onMouseLeave={(e) => activeTab !== 'notes' && (e.currentTarget.style.color = '#888')}
          >
            <span>📝</span> Scratchpad
          </button>
          <button
            onClick={() => setActiveTab("quick-copy")}
            style={{ flex: 1, padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: activeTab === "quick-copy" ? 'rgba(93, 188, 210, 0.15)' : 'transparent', color: activeTab === "quick-copy" ? softBlue : '#888', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onMouseEnter={(e) => activeTab !== 'quick-copy' && (e.currentTarget.style.color = '#fff')}
            onMouseLeave={(e) => activeTab !== 'quick-copy' && (e.currentTarget.style.color = '#888')}
          >
            <span>📑</span> Quick Copy
          </button>
        </div>

        {/* --- TASKS VIEW --- */}
        {activeTab === 'tasks' && (
          <div style={{ animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: '0', color: '#e0e0e0', fontSize: '18px' }}>Tasks</h3>
              {tasks.length > 0 && (
                <button 
                  onClick={() => setTasks([])}
                  style={{ backgroundColor: 'transparent', color: softRed, border: `1px solid ${softRed}`, padding: '4px 10px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer', transition: '0.2s ease', fontWeight: 'bold' }}
                  onMouseEnter={(e) => { e.target.style.backgroundColor = softRed; e.target.style.color = '#fff' }}
                  onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = softRed }}
                >
                  Clear All
                </button>
              )}
            </div>
            
            <form onSubmit={handleAddTask} style={{ display: 'flex', marginBottom: '20px' }}>
              <input 
                type="text" 
                spellCheck={false} 
                autoComplete="off"
                value={newTaskText} 
                onChange={(e) => setNewTaskText(e.target.value)} 
                placeholder="Add a new task..." 
                style={{ flex: 1, padding: '12px 14px', backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '6px 0 0 6px', color: '#fff', outline: 'none', fontSize: '14px', transition: 'border-color 0.2s' }} 
                onFocus={(e) => e.target.style.borderColor = softBlue}
                onBlur={(e) => e.target.style.borderColor = borderColor}
              />
              <button 
                type="submit" 
                style={{ padding: '0 20px', backgroundColor: softBlue, color: deepBg, border: 'none', borderRadius: '0 6px 6px 0', cursor: 'pointer', fontWeight: 'bold', fontSize: '20px', transition: '0.2s' }} 
                onMouseEnter={(e) => e.target.style.backgroundColor = '#4ca6b8'} 
                onMouseLeave={(e) => e.target.style.backgroundColor = softBlue}
              >
                +
              </button>
            </form>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '400px', overflowY: 'auto' }} className="hide-scroll">
              {tasks.length === 0 ? (
                <p style={{ color: '#555', fontSize: '14px', margin: '20px 0', fontStyle: 'italic', textAlign: 'center' }}>No active tasks.</p>
              ) : (
                tasks.map(task => (
                  <div key={task.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: deepBg, padding: '14px 16px', borderRadius: '6px', borderLeft: `3px solid ${task.completed ? borderColor : softBlue}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', flex: 1 }} onClick={() => toggleTask(task.id)}>
                      <div style={{ width: '18px', height: '18px', borderRadius: '4px', border: `2px solid ${task.completed ? '#555' : softBlue}`, backgroundColor: task.completed ? '#2a2a35' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                        {task.completed && <span style={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}>✓</span>}
                      </div>
                      <span style={{ color: task.completed ? '#666' : '#e0e0e0', textDecoration: task.completed ? 'line-through' : 'none', fontSize: '15px', userSelect: 'none', transition: 'color 0.2s' }}>{task.text}</span>
                    </div>
                    <button 
                      onClick={() => deleteTask(task.id)} 
                      style={{ backgroundColor: 'transparent', border: 'none', color: softRed, cursor: 'pointer', fontSize: '20px', fontWeight: 'bold', padding: '0 5px', marginLeft: '10px', opacity: 0.5, transition: '0.2s' }} 
                      onMouseEnter={(e) => e.target.style.opacity = 1} 
                      onMouseLeave={(e) => e.target.style.opacity = 0.5}
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* --- NOTES VIEW --- */}
        {activeTab === 'notes' && (
          <div style={{ animation: 'fadeIn 0.2s ease', display: 'flex', flexDirection: 'column', height: '460px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: '0', color: '#e0e0e0', fontSize: '18px' }}>Scratchpad</h3>
              
              {/* CUSTOM INLINE CONFIRMATION */}
              {noteText.length > 0 && (
                <div>
                  {!confirmClearNotes ? (
                    <button 
                      onClick={() => setConfirmClearNotes(true)}
                      style={{ backgroundColor: 'transparent', color: softRed, border: 'none', padding: '0', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline', transition: 'opacity 0.2s' }}
                      onMouseEnter={(e) => e.target.style.opacity = '0.7'}
                      onMouseLeave={(e) => e.target.style.opacity = '1'}
                    >
                      Clear Notes
                    </button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', animation: 'fadeIn 0.2s ease' }}>
                      <span style={{ fontSize: '12px', color: '#888' }}>Are you sure?</span>
                      <button 
                        onClick={() => { setNoteText(''); setConfirmClearNotes(false); }}
                        style={{ backgroundColor: softRed, color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Yes
                      </button>
                      <button 
                        onClick={() => setConfirmClearNotes(false)}
                        style={{ backgroundColor: 'transparent', color: '#aaa', border: `1px solid #aaa`, padding: '3px 10px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <textarea 
              spellCheck={false}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Jot down base coordinates, farming routes, or vendor lists here... (Auto-saves instantly)"
              className="hide-scroll"
              style={{ 
                flex: 1, backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '8px', 
                padding: '16px', color: '#fff', outline: 'none', fontSize: '15px', lineHeight: '1.6', 
                resize: 'none', fontFamily: 'inherit', transition: 'border-color 0.2s'
              }} 
              onFocus={(e) => { e.target.style.borderColor = softBlue; setConfirmClearNotes(false); }}
              onBlur={(e) => e.target.style.borderColor = borderColor}
            />
          </div>
        )}

        {/* --- QUICK COPY VIEW --- */}
        {activeTab === 'quick-copy' && (
          <div style={{ animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: '0', color: '#e0e0e0', fontSize: '18px' }}>Quick Copy Snippets</h3>
              {snippets.length > 0 && (
                <button 
                  onClick={() => setSnippets([])}
                  style={{ backgroundColor: 'transparent', color: softRed, border: `1px solid ${softRed}`, padding: '4px 10px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer', transition: '0.2s ease', fontWeight: 'bold' }}
                  onMouseEnter={(e) => { e.target.style.backgroundColor = softRed; e.target.style.color = '#fff' }}
                  onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = softRed }}
                >
                  Clear All
                </button>
              )}
            </div>
            
            <form onSubmit={handleAddSnippet} style={{ display: 'flex', marginBottom: '20px' }}>
              <input 
                type="text" 
                spellCheck={false}
                autoComplete="off"
                value={newSnippetText} 
                onChange={(e) => setNewSnippetText(e.target.value)} 
                placeholder="e.g., Base coords: 7234, -1294" 
                style={{ flex: 1, padding: '12px 14px', backgroundColor: deepBg, border: `1px solid ${borderColor}`, borderRadius: '6px 0 0 6px', color: '#fff', outline: 'none', fontSize: '14px', transition: 'border-color 0.2s' }} 
                onFocus={(e) => e.target.style.borderColor = softBlue}
                onBlur={(e) => e.target.style.borderColor = borderColor}
              />
              <button 
                type="submit" 
                style={{ padding: '0 20px', backgroundColor: softBlue, color: deepBg, border: 'none', borderRadius: '0 6px 6px 0', cursor: 'pointer', fontWeight: 'bold', fontSize: '20px', transition: '0.2s' }} 
                onMouseEnter={(e) => e.target.style.backgroundColor = '#4ca6b8'} 
                onMouseLeave={(e) => e.target.style.backgroundColor = softBlue}
              >
                +
              </button>
            </form>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '400px', overflowY: 'auto' }} className="hide-scroll">
              {snippets.length === 0 ? (
                <p style={{ color: '#555', fontSize: '14px', margin: '20px 0', fontStyle: 'italic', textAlign: 'center' }}>No snippets saved yet.</p>
              ) : (
                snippets.map(snippet => (
                  <div key={snippet.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: deepBg, padding: '12px 16px', borderRadius: '6px', borderLeft: `3px solid ${softBlue}` }}>
                    
                    <span style={{ color: '#e0e0e0', fontSize: '15px', wordBreak: 'break-all', paddingRight: '15px', flex: 1 }}>{snippet.text}</span>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                      <button 
                        onClick={() => handleCopy(snippet.text, snippet.id)}
                        style={{ 
                          backgroundColor: copiedIndex === snippet.id ? softBlue : borderColor, 
                          color: copiedIndex === snippet.id ? deepBg : '#fff', 
                          border: 'none', padding: '6px 12px', borderRadius: '4px', 
                          fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' 
                        }}
                        onMouseEnter={(e) => copiedIndex !== snippet.id && (e.target.style.backgroundColor = '#3b3b4f')}
                        onMouseLeave={(e) => copiedIndex !== snippet.id && (e.target.style.backgroundColor = borderColor)}
                      >
                        {copiedIndex === snippet.id ? 'Copied!' : 'Copy'}
                      </button>
                      <button 
                        onClick={() => deleteSnippet(snippet.id)} 
                        style={{ backgroundColor: 'transparent', border: 'none', color: softRed, cursor: 'pointer', fontSize: '20px', fontWeight: 'bold', padding: '0 5px', opacity: 0.5, transition: '0.2s' }} 
                        onMouseEnter={(e) => e.target.style.opacity = 1} 
                        onMouseLeave={(e) => e.target.style.opacity = 0.5}
                      >
                        ×
                      </button>
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}