import React, { useEffect, useState } from 'react';
import { getSchemes, getHealth } from '../utils/api';
import { Home, Landmark, TrendingUp, Leaf, ChevronRight, Wifi, WifiOff, Database } from 'lucide-react';

const CATEGORY_ICONS = {
  Housing: <Home size={14} />,
  Banking: <Landmark size={14} />,
  'Business Loan': <TrendingUp size={14} />,
  Agriculture: <Leaf size={14} />,
};

const SAMPLE_QUERIES = [
  'Am I eligible for PMAY if I live in a village and earn 3 lakhs?',
  'What documents do I need for MUDRA loan?',
  'Tell me about Jan Dhan Yojana benefits',
  'How much subsidy can I get from PMAY?',
  'I am a farmer with 1 hectare land, can I get PM-KISAN?',
];

export const Sidebar = ({ onQuerySelect, onSchemeClick }) => {
  const [schemes, setSchemes] = useState([]);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    getSchemes().then(d => setSchemes(d.schemes)).catch(() => {});
    getHealth().then(setHealth).catch(() => {});
  }, []);

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-brand">
        <div className="brand-icon">⬡</div>
        <div>
          <div className="brand-name">BEACON</div>
          <div className="brand-sub">Financial Guidance System</div>
        </div>
      </div>

      {/* Status */}
      <div className="sidebar-status">
        <div className={`status-dot ${health?.status === 'healthy' ? 'online' : 'offline'}`} />
        <span>{health?.status === 'healthy' ? 'System Online' : 'Connecting...'}</span>
        {health?.kg_connected
          ? <><Database size={11} /><span className="kg-status">KG Active</span></>
          : <><Database size={11} /><span className="kg-status offline">KG Offline</span></>
        }
      </div>

      {/* Schemes */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Available Schemes</div>
        {schemes.map(s => (
          <button key={s.id} className="scheme-item" onClick={() => onSchemeClick(s)}>
            <span className="scheme-icon">{CATEGORY_ICONS[s.category] || <Landmark size={14} />}</span>
            <div className="scheme-item-content">
              <div className="scheme-item-id">{s.id}</div>
              <div className="scheme-item-name">{s.name.substring(0, 32)}...</div>
            </div>
            <ChevronRight size={12} className="scheme-arrow" />
          </button>
        ))}
      </div>

      {/* Sample Queries */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Try asking...</div>
        {SAMPLE_QUERIES.map((q, i) => (
          <button key={i} className="sample-query" onClick={() => onQuerySelect(q)}>
            "{q}"
          </button>
        ))}
      </div>
    </aside>
  );
};
