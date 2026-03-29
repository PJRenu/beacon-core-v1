import React, { useState, useRef, useEffect } from 'react';
import { Send, Target, Search, ChevronRight, Shield, Zap, Database } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { sendMessage } from './utils/api';

const SESSION_ID = uuidv4();

const QUICK_QUESTIONS = [
  'Am I eligible for PMAY if I earn 3 lakhs?',
  'What documents do I need for MUDRA loan?',
  'Tell me about Ayushman Bharat benefits',
  'How much subsidy can I get from PMAY?',
];

export const HomePage = ({ onNavigate }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Namaste! 🙏 I\'m Beacon, your financial guide. Ask me about housing schemes, business loans, pensions, education scholarships, or loan guidance. How can I help you today?',
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (queryOverride) => {
    const query = (queryOverride || input).trim();
    if (!query || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: query }]);
    setLoading(true);
    try {
      const data = await sendMessage(query, SESSION_ID);
      setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Could not connect to BEACON backend. Please ensure it\'s running on port 8000.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="home-hero">
        <div className="home-hero-content">
          <div className="home-hero-badge">
            <Shield size={11} /> Verified Government Data
          </div>
          <h1 className="home-hero-title">
            Verified financial guidance<br />
            and government scheme<br />
            eligibility — <span className="home-hero-accent">in one place</span>
          </h1>
          <p className="home-hero-sub">
            Discover benefits you qualify for, plan financial goals, and get explainable financial guidance tailored to Indian users.
          </p>
          <div className="home-hero-btns">
            <button className="home-btn-primary" onClick={() => onNavigate('goals')}>
              <Target size={15} /> Plan My Financial Goal
            </button>
            <button className="home-btn-secondary" onClick={() => onNavigate('benefits')}>
              <Search size={15} /> Check Missed Benefits
            </button>
          </div>

          {/* Feature pills */}
          <div className="home-feature-pills">
            <span className="home-pill"><Zap size={10} /> RAG-Powered Answers</span>
            <span className="home-pill"><Database size={10} /> Knowledge Graph</span>
            <span className="home-pill"><Shield size={10} /> Official Sources Only</span>
          </div>
        </div>

        {/* Chat Widget */}
        <div className="home-chat-widget">
          <div className="home-chat-header">
            <span className="home-chat-dot online" />
            Beacon Assistant
          </div>
          <div className="home-chat-messages">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`home-chat-msg ${msg.role === 'user' ? 'home-chat-user' : 'home-chat-bot'}`}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="home-chat-msg home-chat-bot">
                <div className="thinking-indicator" style={{ padding: '4px 0', background: 'none', border: 'none', boxShadow: 'none' }}>
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="home-chat-quick">
            {QUICK_QUESTIONS.map((q, i) => (
              <button key={i} className="home-quick-btn" onClick={() => handleSend(q)}>{q}</button>
            ))}
          </div>
          <div className="home-chat-input-row">
            <input
              className="home-chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about schemes, loans, pensions..."
              disabled={loading}
            />
            <button
              className="home-chat-send"
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
