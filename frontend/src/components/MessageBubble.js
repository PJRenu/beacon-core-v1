import React, { useState } from 'react';
import { CitationCard } from './CitationCard';
import { ChevronDown, ChevronUp, Bot, User, GitBranch, Database } from 'lucide-react';
import { FraudWarning, MisinfoFlag, FeedbackWidget } from './FraudWarning';

const INTENT_LABELS = {
  eligibility_check: { label: 'Eligibility Check', color: '#00d4aa' },
  scheme_details: { label: 'Scheme Details', color: '#6c63ff' },
  document_inquiry: { label: 'Documents', color: '#f5c518' },
  benefit_inquiry: { label: 'Benefits', color: '#ff9f43' },
  loan_calculation: { label: 'Loan Calc', color: '#ff6b6b' },
  general_inquiry: { label: 'General', color: '#a0aec0' },
};

const ConfidenceRing = ({ value }) => {
  const pct = value * 100;
  const color = pct >= 85 ? '#00d4aa' : pct >= 70 ? '#f5c518' : '#ff6b6b';
  return (
    <div className="confidence-ring" title={`Confidence: ${pct.toFixed(0)}%`}>
      <svg width="36" height="36" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="14" fill="none" stroke="#1a1f2e" strokeWidth="3" />
        <circle
          cx="18" cy="18" r="14"
          fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={`${pct * 0.879} 87.9`}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
        <text x="18" y="22" textAnchor="middle" fontSize="8" fill={color} fontFamily="Space Mono">
          {pct.toFixed(0)}
        </text>
      </svg>
    </div>
  );
};

// ── Lightweight Markdown Renderer ─────────────────────────────────────────
const MarkdownText = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Empty line → spacer
    if (line.trim() === '') {
      elements.push(<div key={i} style={{ height: '6px' }} />);
      i++;
      continue;
    }

    // Heading ## or ###
    if (line.startsWith('### ')) {
      elements.push(
        <div key={i} style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)', marginTop: '10px', marginBottom: '4px' }}>
          {renderInline(line.slice(4))}
        </div>
      );
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      elements.push(
        <div key={i} style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', marginTop: '12px', marginBottom: '4px' }}>
          {renderInline(line.slice(3))}
        </div>
      );
      i++;
      continue;
    }

    // Bullet list: lines starting with * or - or •
    if (/^[\*\-•]\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^[\*\-•]\s/.test(lines[i])) {
        items.push(lines[i].replace(/^[\*\-•]\s/, '').trim());
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} style={{ margin: '6px 0', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {items.map((item, j) => (
            <li key={j} style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: '1.55' }}>
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list: lines starting with 1. 2. etc
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, '').trim());
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} style={{ margin: '6px 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {items.map((item, j) => (
            <li key={j} style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: '1.55' }}>
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Normal paragraph line
    elements.push(
      <p key={i} style={{ margin: '2px 0', fontSize: '13.5px', lineHeight: '1.65', color: 'var(--text-primary)' }}>
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>{elements}</div>;
};

// Render inline markdown: **bold**, *italic*, `code`
const renderInline = (text) => {
  if (!text) return null;

  // Split on bold (**), italic (*), inline code (`)
  const parts = [];
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
  let last = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Text before match
    if (match.index > last) {
      parts.push(text.slice(last, match.index));
    }

    if (match[0].startsWith('**')) {
      parts.push(<strong key={match.index} style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{match[2]}</strong>);
    } else if (match[0].startsWith('*')) {
      parts.push(<em key={match.index}>{match[3]}</em>);
    } else if (match[0].startsWith('`')) {
      parts.push(
        <code key={match.index} style={{
          fontFamily: 'var(--mono)', fontSize: '12px',
          background: 'var(--bg-3)', padding: '1px 5px',
          borderRadius: '4px', color: 'var(--blue)'
        }}>
          {match[4]}
        </code>
      );
    }

    last = match.index + match[0].length;
  }

  // Remaining text
  if (last < text.length) {
    parts.push(text.slice(last));
  }

  return parts.length > 0 ? parts : text;
};

// ── Message Bubble ────────────────────────────────────────────────────────
export const MessageBubble = ({ message }) => {
  const [showTrace, setShowTrace] = useState(false);
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="message-row user-row">
        <div className="message-bubble user-bubble">
          <p>{message.content}</p>
        </div>
        <div className="avatar user-avatar"><User size={14} /></div>
      </div>
    );
  }

  const intentInfo = INTENT_LABELS[message.intent] || INTENT_LABELS.general_inquiry;

  return (
    <div className="message-row assistant-row">
      <div className="avatar bot-avatar"><Bot size={14} /></div>
      <div className="message-content-wrapper">
        {/* Meta bar */}
        <div className="message-meta">
          <span className="intent-badge" style={{ background: `${intentInfo.color}20`, color: intentInfo.color, borderColor: `${intentInfo.color}40` }}>
            {intentInfo.label}
          </span>
          {message.kg_data_used && (
            <span className="kg-badge"><Database size={10} /> KG-Grounded</span>
          )}
          <span className="latency-badge">{message.latency_ms}ms</span>
          {message.confidence && <ConfidenceRing value={message.confidence} />}
        </div>

        {/* Answer — rendered markdown */}
        <div className="message-bubble assistant-bubble">
          <MarkdownText content={message.content} />
        </div>

        {/* Fraud + Misinfo + Feedback */}
        <FraudWarning query={message.userQuery} answer={message.content} />
        <MisinfoFlag query={message.userQuery} answer={message.content} citations={message.citations} />
        <FeedbackWidget query={message.userQuery} answer={message.content} sessionId="beacon-session" />

        {/* Citations */}
        {message.citations && message.citations.length > 0 && (
          <div className="citations-section">
            <div className="citations-title">📎 Sources</div>
            {message.citations.map((c, i) => (
              <CitationCard key={i} citation={c} index={i} />
            ))}
          </div>
        )}

        {/* Reasoning Trace */}
        {message.reasoning_trace && message.reasoning_trace.length > 0 && (
          <div className="trace-section">
            <button className="trace-toggle" onClick={() => setShowTrace(!showTrace)}>
              <GitBranch size={12} />
              Reasoning Trace
              {showTrace ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
            {showTrace && (
              <div className="trace-list">
                {message.reasoning_trace.map((step, i) => (
                  <div key={i} className="trace-step">
                    <span className="trace-num">{i + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};