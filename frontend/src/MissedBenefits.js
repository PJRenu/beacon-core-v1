import React, { useState } from 'react';
import { CheckCircle, ChevronDown, ChevronUp, ExternalLink, AlertCircle, ArrowLeft, Sparkles } from 'lucide-react';

const API_BASE = process.env.REACT_APP_GOALS_API_URL || 'http://localhost:3001';

const INCOME_RANGES = [
  { value: 'below-1l', label: 'Below ₹1 lakh' },
  { value: '1l-3l', label: '₹1 lakh – ₹3 lakh' },
  { value: '3l-6l', label: '₹3 lakh – ₹6 lakh' },
  { value: '6l-10l', label: '₹6 lakh – ₹10 lakh' },
  { value: '10l-18l', label: '₹10 lakh – ₹18 lakh' },
  { value: 'above-18l', label: 'Above ₹18 lakh' },
];

const OCCUPATIONS = [
  { value: 'salaried', label: 'Salaried Employee' },
  { value: 'self-employed', label: 'Self-Employed' },
  { value: 'business', label: 'Business Owner' },
  { value: 'farmer', label: 'Farmer / Agriculture' },
  { value: 'student', label: 'Student' },
  { value: 'homemaker', label: 'Homemaker' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'unemployed', label: 'Unemployed' },
];

const SchemeCard = ({ scheme, defaultOpen }) => {
  const [open, setOpen] = useState(defaultOpen || false);
  const isEligible = scheme.status === 'eligible';

  return (
    <div className={`benefit-card ${isEligible ? 'benefit-eligible' : 'benefit-near'}`}>
      <div className="benefit-card-header" onClick={() => setOpen(o => !o)}>
        <div className="benefit-card-left">
          <span className={`benefit-status-icon ${isEligible ? 'eligible' : 'near'}`}>
            {isEligible ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          </span>
          <div>
            <div className="benefit-card-name">{scheme.name}</div>
            <div className="benefit-card-meta">
              <span className="benefit-category-tag">{scheme.category}</span>
              <span className="benefit-amount">{scheme.estimatedBenefit}</span>
            </div>
          </div>
        </div>
        <span className="benefit-chevron">{open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</span>
      </div>

      {open && (
        <div className="benefit-card-body">
          <p className="benefit-explain">{scheme.explainability}</p>

          {scheme.improvementTip && (
            <div className="benefit-tip">
              <span className="benefit-tip-icon">💡</span>
              <span>{scheme.improvementTip}</span>
            </div>
          )}

          <div className="benefit-docs">
            <div className="benefit-docs-title">Required Documents</div>
            <div className="benefit-docs-chips">
              {scheme.documents?.map((d, i) => (
                <span key={i} className="benefit-doc-chip">{d}</span>
              ))}
            </div>
          </div>

          <a href={scheme.applyLink} target="_blank" rel="noreferrer" className="benefit-apply-btn">
            <ExternalLink size={12} /> Apply Now
          </a>
        </div>
      )}
    </div>
  );
};

export const MissedBenefits = () => {
  const [form, setForm] = useState({
    age: '', incomeRange: '', occupation: '', location: '', familySize: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheck = async () => {
    if (!form.age || !form.incomeRange || !form.occupation || !form.location || !form.familySize) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/benefits/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: Number(form.age),
          incomeRange: form.incomeRange,
          occupation: form.occupation,
          location: form.location,
          familySize: Number(form.familySize),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Check failed');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalSchemes = result ? result.eligible.length + result.nearEligible.length : 0;

  if (result) {
    return (
      <div className="page-content">
        <div className="page-header">
          <h1 className="page-title">Missed Benefits Checker</h1>
          <p className="page-sub">Discover government schemes you may be eligible for but haven't claimed.</p>
        </div>

        <button className="back-btn" onClick={() => setResult(null)}>
          <ArrowLeft size={14} /> Check Again
        </button>

        {/* Progress */}
        <div className="benefit-progress-card">
          <div className="benefit-progress-header">
            <span className="benefit-progress-label">Benefit Unlock Progress</span>
            <span className="benefit-progress-pct" style={{ color: '#00c49a' }}>
              {result.unlockPercentage}%
            </span>
          </div>
          <div className="benefit-progress-bar">
            <div className="benefit-progress-fill" style={{ width: `${result.unlockPercentage}%` }} />
          </div>
          <p className="benefit-progress-sub">
            You're eligible for {result.eligible.length} out of {totalSchemes} schemes we checked.
          </p>
          <p className="benefit-total-value">
            Estimated total benefit value: ₹{result.totalBenefitEstimate?.toLocaleString('en-IN')}
          </p>
        </div>

        {/* AI Insight */}
        {result.aiInsight && (
          <div className="benefit-ai-insight">
            <div className="benefit-ai-title"><Sparkles size={13} /> AI Insight</div>
            <p>{result.aiInsight}</p>
          </div>
        )}

        {/* Eligible */}
        {result.eligible.length > 0 && (
          <div className="benefit-section">
            <div className="benefit-section-title eligible">
              <CheckCircle size={15} /> Eligible Schemes ({result.eligible.length})
            </div>
            {result.eligible.map((s, i) => (
              <SchemeCard key={s.id} scheme={s} defaultOpen={i === 0} />
            ))}
          </div>
        )}

        {/* Near-eligible */}
        {result.nearEligible.length > 0 && (
          <div className="benefit-section">
            <div className="benefit-section-title near">
              <AlertCircle size={15} /> Near-Eligible Schemes ({result.nearEligible.length})
            </div>
            {result.nearEligible.map(s => (
              <SchemeCard key={s.id} scheme={s} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Missed Benefits Checker</h1>
        <p className="page-sub">Discover government schemes you may be eligible for but haven't claimed.</p>
      </div>

      <div className="form-card">
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Age</label>
            <input
              className="form-input"
              type="number"
              placeholder="e.g. 30"
              value={form.age}
              onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Annual Income Range</label>
            <select
              className="form-select"
              value={form.incomeRange}
              onChange={e => setForm(f => ({ ...f, incomeRange: e.target.value }))}
            >
              <option value="">Select range</option>
              {INCOME_RANGES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Occupation</label>
            <select
              className="form-select"
              value={form.occupation}
              onChange={e => setForm(f => ({ ...f, occupation: e.target.value }))}
            >
              <option value="">Select occupation</option>
              {OCCUPATIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">State</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g. Maharashtra"
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Family Size</label>
            <input
              className="form-input"
              type="number"
              placeholder="e.g. 4"
              value={form.familySize}
              onChange={e => setForm(f => ({ ...f, familySize: e.target.value }))}
            />
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <button
          className="form-submit-btn"
          onClick={handleCheck}
          disabled={loading}
        >
          {loading ? 'Checking...' : 'Check My Benefits'}
        </button>
      </div>
    </div>
  );
};
