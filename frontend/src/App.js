import React, { useState, useRef, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Send, Trash2, Menu, X, Home, Target, Search, MessageSquare } from 'lucide-react';
import { sendMessage, clearSession } from './utils/api';
import { MessageBubble } from './components/MessageBubble';
import { Sidebar } from './components/Sidebar';
import { SchemeModal } from './components/SchemeModal';
import { HomePage } from './HomePage';
import { GoalPlanner } from './GoalPlanner';
import { MissedBenefits } from './MissedBenefits';
import { useLang } from './context/LanguageContext';
import { LANGUAGES, t } from './utils/i18n';
import './App.css';

const SESSION_ID = uuidv4();

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: <Home size={15} /> },
  { id: 'goals', label: 'Goal Planner', icon: <Target size={15} /> },
  { id: 'benefits', label: 'Missed Benefits', icon: <Search size={15} /> },
  { id: 'chat', label: 'Chat', icon: <MessageSquare size={15} /> },
];

export default function App() {
  const { lang, setLang } = useLang();

  const [page, setPage] = useState('home');
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: t(lang, 'welcome'),
    intent: 'general_inquiry',
    confidence: 1.0,
    citations: [],
    reasoning_trace: [],
    kg_data_used: false,
    latency_ms: 0,
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState(null);
  const bottomRef = useRef(null);

  // Update welcome message when language changes
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ ...prev[0], content: t(lang, 'welcome') }];
      }
      return prev;
    });
  }, [lang]);

  useEffect(() => {
    if (page === 'chat') bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, page]);

  // ── handleSend with language instruction ─────────────────────────────
  const handleSend = useCallback(async (queryOverride) => {
    const query = (queryOverride || input).trim();
    if (!query || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: query }]);
    setLoading(true);
    try {
      const langInstruction = t(lang, 'languageInstruction');
      const queryWithLang = `${query}\n\n[${langInstruction}]`;
      const data = await sendMessage(queryWithLang, SESSION_ID);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.answer,
        userQuery: query,
        intent: data.intent,
        confidence: data.confidence,
        citations: data.citations,
        reasoning_trace: data.reasoning_trace,
        kg_data_used: data.kg_data_used,
        latency_ms: data.latency_ms,
        entities: data.entities,
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Connection error: ${err.message}. Please ensure the BEACON backend is running on port 8000.`,
        intent: 'general_inquiry',
        confidence: 0,
        citations: [],
        reasoning_trace: [],
        kg_data_used: false,
        latency_ms: 0,
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, lang]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleClear = async () => {
    await clearSession(SESSION_ID).catch(() => {});
    setMessages([{
      role: 'assistant',
      content: t(lang, 'welcome'),
      intent: 'general_inquiry',
      confidence: 1.0,
      citations: [],
      reasoning_trace: [],
      kg_data_used: false,
      latency_ms: 0,
    }]);
  };

  const navigate = (target) => {
    setPage(target);
    setSidebarOpen(false);
  };

  // ── Language Selector (reused in both navbars) ────────────────────────
  const LangSelect = ({ style }) => (
    <select
      className="lang-selector"
      value={lang}
      onChange={e => setLang(e.target.value)}
      style={style}
    >
      {LANGUAGES.map(l => (
        <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
      ))}
    </select>
  );

  // ── Top Nav ───────────────────────────────────────────────────────────
  const TopNav = () => (
    <nav className="top-nav">
      <div className="top-nav-brand" onClick={() => setPage('home')} style={{ cursor: 'pointer' }}>
        <div className="top-nav-icon">⬡</div>
        <span className="top-nav-name">Beacon</span>
      </div>
      <div className="top-nav-links">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`top-nav-link ${page === item.id ? 'active' : ''}`}
            onClick={() => navigate(item.id)}
          >
            {item.icon} {t(lang, item.id)}
          </button>
        ))}
      </div>
      <LangSelect />
    </nav>
  );

  if (page === 'home') {
    return (
      <div className="app-root home-layout">
        <TopNav />
        <HomePage onNavigate={navigate} lang={lang} />
      </div>
    );
  }

  if (page === 'goals' || page === 'benefits') {
    return (
      <div className="app-root page-layout">
        <TopNav />
        <div className="page-body">
          {page === 'goals' ? <GoalPlanner lang={lang} /> : <MissedBenefits lang={lang} />}
        </div>
      </div>
    );
  }

  // Chat page
  return (
    <div className="app-root">
      <div className={`sidebar-wrapper ${sidebarOpen ? 'open' : 'closed'}`}>
        <Sidebar onQuerySelect={(q) => handleSend(q)} onSchemeClick={setSelectedScheme} />
      </div>
      <div className="main-area">
        <header className="topbar">
          <button className="topbar-btn" onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="topbar-title">
            <span className="topbar-beacon">BEACON</span>
            <span className="topbar-sub">Financial Dialogue System</span>
          </div>
          <div className="topbar-nav">
            {NAV_ITEMS.filter(n => n.id !== 'chat').map(item => (
              <button key={item.id} className="topbar-nav-link" onClick={() => navigate(item.id)}>
                {item.icon} {t(lang, item.id)}
              </button>
            ))}
          </div>
          <LangSelect style={{ marginRight: '8px' }} />
          <button className="topbar-btn" onClick={handleClear} title={t(lang, 'clearChat')}>
            <Trash2 size={16} />
          </button>
        </header>
        <div className="messages-area">
          {messages.map((msg, i) => <MessageBubble key={i} message={msg} />)}
          {loading && (
            <div className="message-row assistant-row">
              <div className="avatar bot-avatar">⬡</div>
              <div className="thinking-indicator"><span /><span /><span /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div className="input-area">
          <div className="input-wrapper">
            <textarea
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t(lang, 'placeholder')}
              rows={1}
              disabled={loading}
            />
            <button
              className={`send-btn ${loading ? 'disabled' : ''}`}
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
            >
              <Send size={16} />
            </button>
          </div>
          <div className="input-hint">{t(lang, 'poweredBy')}</div>
        </div>
      </div>
      {selectedScheme && <SchemeModal scheme={selectedScheme} onClose={() => setSelectedScheme(null)} />}
    </div>
  );
}