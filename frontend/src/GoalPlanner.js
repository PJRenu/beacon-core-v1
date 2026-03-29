import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, TrendingUp, Target, Home, GraduationCap, Briefcase, Umbrella, DollarSign } from 'lucide-react';

const API_BASE = process.env.REACT_APP_GOALS_API_URL || 'http://localhost:3001';

const GOAL_TYPES = [
  { value: 'house', label: 'Buy a House', icon: <Home size={22} />, color: '#2563eb' },
  { value: 'retirement', label: 'Retirement', icon: <Umbrella size={22} />, color: '#7c3aed' },
  { value: 'education', label: 'Education', icon: <GraduationCap size={22} />, color: '#0891b2' },
  { value: 'business', label: 'Start Business', icon: <Briefcase size={22} />, color: '#059669' },
  { value: 'emergency', label: 'Emergency Fund', icon: <DollarSign size={22} />, color: '#d97706' },
  { value: 'other', label: 'Other Goal', icon: <Target size={22} />, color: '#dc2626' },
];

const EMPLOYMENT_TYPES = [
  { value: 'salaried', label: 'Salaried' },
  { value: 'self-employed', label: 'Self-Employed' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'business', label: 'Business Owner' },
];

const RISK_OPTIONS = [
  { value: 'conservative', label: 'Conservative', desc: 'Low risk, stable returns (FDs, PPF)' },
  { value: 'moderate', label: 'Moderate (Balanced)', desc: 'Mixed equity + debt instruments' },
  { value: 'aggressive', label: 'Aggressive', desc: 'High equity, maximum growth potential' },
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry',
];

const StepIndicator = ({ current, total }) => (
  <div className="step-indicator">
    {Array.from({ length: total }).map((_, i) => (
      <React.Fragment key={i}>
        <div className={`step-dot ${i < current ? 'done' : i === current - 1 ? 'active' : ''}`}>
          {i < current - 1 ? '✓' : i + 1}
        </div>
        {i < total - 1 && <div className={`step-line ${i < current - 1 ? 'done' : ''}`} />}
      </React.Fragment>
    ))}
  </div>
);

const AllocationBar = ({ alloc }) => (
  <div className="alloc-item">
    <div className="alloc-header">
      <div>
        <span className="alloc-name">{alloc.name}</span>
        <span className="alloc-return">{alloc.expectedReturn}</span>
      </div>
      <span className="alloc-pct">{alloc.percentage}%</span>
    </div>
    <div className="alloc-bar-track">
      <div
        className="alloc-bar-fill"
        style={{ width: `${alloc.percentage}%`, background: alloc.color }}
      />
    </div>
    <div className="alloc-instruments">
      {alloc.instruments?.slice(0, 3).map((ins, i) => (
        <span key={i} className="alloc-chip">{ins}</span>
      ))}
    </div>
  </div>
);

export const GoalPlanner = () => {
  const [step, setStep] = useState(1);
  const [goalType, setGoalType] = useState('');
  const [form, setForm] = useState({
    goalAmount: '', timeline: '', currentSavings: '0',
    monthlyIncome: '', employmentType: 'salaried', age: '',
    riskTolerance: 'moderate', state: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recalcForm, setRecalcForm] = useState(null);
  const [recalcLoading, setRecalcLoading] = useState(false);

  const handleGenerate = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/goals/calculate?ai=true`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalType,
          goalAmount: Number(form.goalAmount),
          timeline: Number(form.timeline),
          currentSavings: Number(form.currentSavings) || 0,
          monthlyIncome: Number(form.monthlyIncome),
          employmentType: form.employmentType,
          age: Number(form.age),
          riskTolerance: form.riskTolerance,
          state: form.state,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error((data.errors || [data.error]).join(', '));
      setResult(data);
      setRecalcForm({
        goalAmount: form.goalAmount,
        timeline: form.timeline,
        riskTolerance: form.riskTolerance,
      });
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    setRecalcLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/goals/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalType,
          goalAmount: Number(recalcForm.goalAmount),
          timeline: Number(recalcForm.timeline),
          currentSavings: Number(form.currentSavings) || 0,
          monthlyIncome: Number(form.monthlyIncome),
          employmentType: form.employmentType,
          age: Number(form.age),
          riskTolerance: recalcForm.riskTolerance,
          state: form.state,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error('Recalculation failed');
      setResult(data);
    } catch {}
    finally { setRecalcLoading(false); }
  };

  const feasibilityColor = result?.feasibility === 'Achievable' ? '#16a34a'
    : result?.feasibility === 'Moderate' ? '#d97706' : '#dc2626';

  // Step 1: Goal type selection
  if (step === 1) {
    return (
      <div className="page-content">
        <div className="page-header">
          <h1 className="page-title">Financial Goal Planner</h1>
          <p className="page-sub">Plan your financial future step by step.</p>
        </div>
        <StepIndicator current={1} total={3} />
        <div className="goal-type-section">
          <h2 className="goal-type-heading">What are you saving for?</h2>
          <div className="goal-type-grid">
            {GOAL_TYPES.map(g => (
              <button
                key={g.value}
                className={`goal-type-card ${goalType === g.value ? 'selected' : ''}`}
                style={goalType === g.value ? { borderColor: g.color, background: `${g.color}0d` } : {}}
                onClick={() => setGoalType(g.value)}
              >
                <span className="goal-type-icon" style={{ color: g.color }}>{g.icon}</span>
                <span className="goal-type-label">{g.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="step-nav">
          <div />
          <button
            className="step-btn-next"
            disabled={!goalType}
            onClick={() => setStep(2)}
          >
            Next <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Goal details form
  if (step === 2) {
    return (
      <div className="page-content">
        <div className="page-header">
          <h1 className="page-title">Financial Goal Planner</h1>
          <p className="page-sub">Plan your financial future step by step.</p>
        </div>
        <StepIndicator current={2} total={3} />
        <div className="form-section-title">Tell us about your goal</div>

        <div className="form-card">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Goal Amount (₹)</label>
              <input className="form-input" type="number" placeholder="e.g. 5000000"
                value={form.goalAmount} onChange={e => setForm(f => ({ ...f, goalAmount: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Timeline (years)</label>
              <input className="form-input" type="number" placeholder="e.g. 10"
                value={form.timeline} onChange={e => setForm(f => ({ ...f, timeline: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Current Savings (₹)</label>
              <input className="form-input" type="number" placeholder="e.g. 200000"
                value={form.currentSavings} onChange={e => setForm(f => ({ ...f, currentSavings: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Monthly Income (₹)</label>
              <input className="form-input" type="number" placeholder="e.g. 50000"
                value={form.monthlyIncome} onChange={e => setForm(f => ({ ...f, monthlyIncome: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Employment Type</label>
              <select className="form-select" value={form.employmentType}
                onChange={e => setForm(f => ({ ...f, employmentType: e.target.value }))}>
                {EMPLOYMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Age</label>
              <input className="form-input" type="number" placeholder="e.g. 30"
                value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Risk Tolerance</label>
              <select className="form-select" value={form.riskTolerance}
                onChange={e => setForm(f => ({ ...f, riskTolerance: e.target.value }))}>
                {RISK_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">State</label>
              <select className="form-select" value={form.state}
                onChange={e => setForm(f => ({ ...f, state: e.target.value }))}>
                <option value="">Select state</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {error && <div className="form-error">{error}</div>}
        </div>

        <div className="step-nav">
          <button className="step-btn-back" onClick={() => setStep(1)}>
            <ArrowLeft size={14} /> Back
          </button>
          <button
            className="step-btn-next"
            disabled={loading || !form.goalAmount || !form.timeline || !form.monthlyIncome || !form.age}
            onClick={handleGenerate}
          >
            {loading ? 'Generating...' : <><TrendingUp size={14} /> Generate Plan</>}
          </button>
        </div>
      </div>
    );
  }

  // Step 3: Results
  return (
    <div className="page-content goal-results">
      <div className="goal-results-main">
        {/* Feasibility */}
        <div className="result-card">
          <div className="result-card-header">
            <h3>Goal Feasibility</h3>
            <span className="feasibility-badge" style={{ background: `${feasibilityColor}15`, color: feasibilityColor, borderColor: `${feasibilityColor}30` }}>
              {result.feasibility}
            </span>
          </div>
          <div className="feasibility-sub">Progress toward your goal</div>
          <div className="feasibility-bar-track">
            <div className="feasibility-bar-fill" style={{ width: `${result.progressPercent}%` }} />
          </div>
          <div className="feasibility-pct">{result.progressPercent}% saved</div>
          <div className="feasibility-inflation">
            Inflation-adjusted goal (6% p.a.): ₹{result.inflationAdjustedGoal?.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Key numbers */}
        <div className="result-numbers">
          <div className="result-number-card">
            <div className="result-number">₹{result.gap?.toLocaleString('en-IN')}</div>
            <div className="result-number-label">Gap to fill</div>
          </div>
          <div className="result-number-card highlight">
            <div className="result-number">₹{result.monthlySavingRequired?.toLocaleString('en-IN')}</div>
            <div className="result-number-label">Monthly saving needed</div>
          </div>
          <div className="result-number-card">
            <div className="result-number">₹{result.projectedCorpus?.toLocaleString('en-IN')}</div>
            <div className="result-number-label">Projected corpus</div>
          </div>
        </div>

        {/* Investment allocation */}
        <div className="result-card">
          <h3>Suggested Investment Allocation</h3>
          <div className="alloc-list">
            {result.investmentAllocation?.map((a, i) => (
              <AllocationBar key={i} alloc={a} />
            ))}
          </div>
        </div>

        {/* Tax benefits */}
        {result.taxBenefits?.length > 0 && (
          <div className="result-card">
            <h3>💰 Tax Benefits Available</h3>
            <ul className="tax-list">
              {result.taxBenefits.map((t, i) => (
                <li key={i} className="tax-item">{t}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Milestones */}
        {result.milestones?.length > 0 && (
          <div className="result-card">
            <h3>🎯 Milestones</h3>
            <div className="milestone-list">
              {result.milestones.map((m, i) => (
                <div key={i} className={`milestone-item ${m.completed ? 'completed' : ''}`}>
                  <span className="milestone-label">{m.label}</span>
                  <span className="milestone-year">Year {m.year <= result.yearsToGoal ? m.year : 'After goal'}</span>
                  <span className="milestone-amount">₹{m.amount?.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="goal-results-sidebar">
        {/* AI Insight */}
        {result.aiInsight && (
          <div className="result-card ai-insight-card">
            <div className="ai-insight-title"><Sparkles size={13} /> AI Insight</div>
            <p className="ai-insight-text">{result.aiInsight}</p>
          </div>
        )}

        {/* Smart Tips */}
        {result.tips?.length > 0 && (
          <div className="result-card">
            <h3>💡 Smart Tips</h3>
            {result.tips.map((t, i) => (
              <p key={i} className="tip-item">{t}</p>
            ))}
          </div>
        )}

        {/* Adjust & Recalculate */}
        {recalcForm && (
          <div className="result-card">
            <h3>🔄 Adjust &amp; Recalculate</h3>
            <div className="form-field" style={{ marginBottom: 12 }}>
              <label className="form-label">Goal Amount (₹)</label>
              <input className="form-input" type="number"
                value={recalcForm.goalAmount}
                onChange={e => setRecalcForm(f => ({ ...f, goalAmount: e.target.value }))} />
            </div>
            <div className="form-field" style={{ marginBottom: 12 }}>
              <label className="form-label">Timeline (years)</label>
              <input className="form-input" type="number"
                value={recalcForm.timeline}
                onChange={e => setRecalcForm(f => ({ ...f, timeline: e.target.value }))} />
            </div>
            <div className="form-field" style={{ marginBottom: 16 }}>
              <label className="form-label">Risk Tolerance</label>
              <select className="form-select" value={recalcForm.riskTolerance}
                onChange={e => setRecalcForm(f => ({ ...f, riskTolerance: e.target.value }))}>
                {RISK_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <button className="recalculate-btn" onClick={handleRecalculate} disabled={recalcLoading}>
              {recalcLoading ? 'Recalculating...' : 'Recalculate Now'}
            </button>
          </div>
        )}

        <button className="back-btn" style={{ marginTop: 8 }} onClick={() => { setStep(1); setResult(null); setGoalType(''); }}>
          <ArrowLeft size={14} /> Start Over
        </button>
      </div>
    </div>
  );
};
