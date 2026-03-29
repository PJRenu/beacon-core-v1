import React, { useState } from 'react';
import { ExternalLink, ChevronDown, ChevronUp, Shield, Zap } from 'lucide-react';

const ScoreBar = ({ value, label, color }) => (
  <div className="score-bar-container">
    <span className="score-label">{label}</span>
    <div className="score-bar-track">
      <div
        className="score-bar-fill"
        style={{ width: `${value * 100}%`, background: color }}
      />
    </div>
    <span className="score-value">{(value * 100).toFixed(0)}%</span>
  </div>
);

export const CitationCard = ({ citation, index }) => {
  const [expanded, setExpanded] = useState(false);

  const combinedScore = citation.combined_score || 
    ((citation.similarity_score * 0.6 + citation.authority_score * 0.4));

  const getScoreColor = (score) => {
    if (score >= 0.85) return '#00d4aa';
    if (score >= 0.70) return '#f5c518';
    return '#ff6b6b';
  };

  return (
    <div className="citation-card">
      <div className="citation-header" onClick={() => setExpanded(!expanded)}>
        <div className="citation-index">[{index + 1}]</div>
        <div className="citation-main">
          <div className="citation-name">{citation.source_name}</div>
          <div className="citation-meta">
            <span className="citation-date">Updated: {citation.last_updated}</span>
            <span
              className="citation-score-badge"
              style={{ background: `${getScoreColor(combinedScore)}22`, color: getScoreColor(combinedScore), borderColor: `${getScoreColor(combinedScore)}44` }}
            >
              Score: {(combinedScore * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        <div className="citation-actions">
          <a
            href={citation.url}
            target="_blank"
            rel="noreferrer"
            className="citation-link"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink size={13} />
          </a>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {expanded && (
        <div className="citation-expanded">
          <div className="citation-excerpt">"{citation.excerpt}"</div>
          <div className="citation-scores">
            <ScoreBar value={citation.similarity_score} label={<><Zap size={10} /> Relevance</>} color="#6c63ff" />
            <ScoreBar value={citation.authority_score} label={<><Shield size={10} /> Authority</>} color="#00d4aa" />
            <ScoreBar value={combinedScore} label="Combined" color="#f5c518" />
          </div>
          <a href={citation.url} target="_blank" rel="noreferrer" className="citation-full-url">
            {citation.url}
          </a>
        </div>
      )}
    </div>
  );
};
