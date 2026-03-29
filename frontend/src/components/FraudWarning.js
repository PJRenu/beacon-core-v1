import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const FraudWarning = ({ query, answer }) => {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!query) return;
    fetch(`${API_BASE}/fraud-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, answer }),
    })
      .then(r => r.json())
      .then(setResult)
      .catch(() => {});
  }, [query, answer]);

  if (!result || result.risk_level === 'LOW') return null;

  return (
    <div className={`fraud-warning ${result.risk_level === 'HIGH' ? 'fraud-high' : 'fraud-medium'}`}>
      <div className="fraud-warning-header">
        <AlertTriangle size={14} />
        <span>{result.risk_level === 'HIGH' ? '🚨 Scam Alert' : '⚠️ Caution'}</span>
      </div>
      {result.fraud_flags.map((f, i) => (
        <p key={i} className="fraud-flag-msg">{f.message}</p>
      ))}
      <p className="fraud-advice">{result.advice}</p>
    </div>
  );
};

export const MisinfoFlag = ({ query, answer, citations }) => {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!answer) return;
    fetch(`${API_BASE}/validate-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, answer, citations: citations || [] }),
    })
      .then(r => r.json())
      .then(setResult)
      .catch(() => {});
  }, [answer, query, citations]);

  if (!result || result.is_reliable) return null;

  return (
    <div className="misinfo-flag">
      <ShieldCheck size={12} />
      <span>Validation score: {(result.validation_score * 100).toFixed(0)}% — {result.recommendation}</span>
    </div>
  );
};

export const FeedbackWidget = ({ query, answer, sessionId }) => {
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (r) => {
    setRating(r);
    await fetch(`${API_BASE}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query, answer, session_id: sessionId,
        rating: r, relevant: r >= 3, citations_helpful: r >= 4,
      }),
    }).catch(() => {});
    setSubmitted(true);
  };

  if (submitted) return <div className="feedback-thanks">Thanks for your feedback!</div>;

  return (
    <div className="feedback-widget">
      <span className="feedback-label">Was this helpful?</span>
      {[1, 2, 3, 4, 5].map(r => (
        <button
          key={r}
          className={`feedback-star ${rating >= r ? 'active' : ''}`}
          onClick={() => handleSubmit(r)}
        >★</button>
      ))}
    </div>
  );
};