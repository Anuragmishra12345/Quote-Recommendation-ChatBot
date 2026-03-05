import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [page, setPage] = useState('chat'); // 'chat' or 'about'
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([{ text: "Welcome to QuoteGenie.ai. How can I inspire you today?", sender: 'bot' }]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { text: input, sender: 'user' };
    setMessages([...messages, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://127.0.0.1:5000/chat', { message: input });
      setMessages(prev => [...prev, { text: res.data.reply, sender: 'bot', intent: res.data.intent }]);
    } catch (err) {
      setMessages(prev => [...prev, { text: "Connection Error: Backend unreachable.", sender: 'bot' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <div className="sidebar">
        <div className="brand-section">
          <h1 className="brand-logo">QuoteGenie<span>.ai</span></h1>
          <p className="brand-tag">NLP Quote Engine</p>
        </div>
        
        <nav className="nav-menu">
          <button className={page === 'chat' ? 'active' : ''} onClick={() => setPage('chat')}>💬 Chat Bot</button>
          <button className={page === 'about' ? 'active' : ''} onClick={() => setPage('about')}>👥 About Us</button>
        </nav>

        <div className="sidebar-footer">
          <p>LNCT Bhopal</p>
          <p>B.Tech CSE 2027</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        {page === 'chat' ? (
          <div className="chat-interface">
  <div className="chat-container">
    <div className="chat-scroll">
      {messages.map((m, i) => (
        <div key={i} className={`msg-row ${m.sender}`}>
          <div className="avatar-circle">{m.sender === 'user' ? 'U' : 'AI'}</div>
          <div className="msg-bubble">
            {m.intent && <span className="intent-tag">Intent: {m.intent}</span>}
            <div className="text-content">{m.text}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
  
  <div className="input-area">
    <div className="input-box-wrapper">
      <input 
        value={input} 
        onChange={(e) => setInput(e.target.value)} 
        onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
        placeholder="Tell me how your day is going..." 
      />
      <button className="send-btn-icon" onClick={handleSend} disabled={loading}>
        {loading ? '...' : '→'}
      </button>
    </div>
  </div>
</div>
        ) : (
          <div className="about-page">
            <h2>About the Project</h2>
            <p className="project-desc">
              <strong>QuoteGenie.ai</strong> is an intelligent conversational system designed to provide personalized quote recommendations using Natural Language Processing. 
              By analyzing user emotions through intent classification, it delivers context-aware motivation and inspiration.
            </p>
            
            <div className="team-grid">
              <h3>Our Team</h3>
              <div className="member-card"><strong>Tanishka Saxena</strong> <span>Lead Developer</span></div>
              <div className="member-card"><strong>Anurag Mishra</strong> <span>Backend & NLU Logic</span></div>
              <div className="member-card"><strong>Bhavin Suryavanshi</strong> <span>Frontend & UI/UX</span></div>
            </div>

            <div className="tech-stack">
              <h3>Technologies Used</h3>
              <ul>
                <li><strong>Frontend:</strong> React.js & Vite</li>
                <li><strong>Backend:</strong> Python Flask</li>
                <li><strong>NLP:</strong> Rasa-inspired Intent Mapping</li>
                <li><strong>AI Model:</strong> Gemini 2.5 Flash</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;