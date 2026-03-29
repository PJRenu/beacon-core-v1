import React, { useEffect, useState } from 'react';
import { getSchemeDetails } from '../utils/api';
import { X, ExternalLink, CheckCircle, FileText, Gift } from 'lucide-react';

export const SchemeModal = ({ scheme, onClose }) => {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    if (scheme) {
      getSchemeDetails(scheme.id).then(setDetails).catch(() => {});
    }
  }, [scheme]);

  if (!scheme) return null;

  const s = details?.scheme || scheme;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-scheme-id">{s.id}</div>
            <div className="modal-scheme-name">{s.full_name || s.name}</div>
            <div className="modal-scheme-ministry">{s.ministry}</div>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-body">
          <p className="modal-description">{s.description}</p>

          {details?.eligibilities?.length > 0 && (
            <div className="modal-section">
              <div className="modal-section-title"><CheckCircle size={14} /> Eligibility</div>
              {details.eligibilities.map((e, i) => (
                <div key={i} className="modal-item">
                  <strong>{e.category}</strong>: {e.description}
                  {e.income_max < 99999999 && <span className="modal-tag">Up to ₹{e.income_max?.toLocaleString()}/yr</span>}
                  <span className="modal-tag">{e.location_type}</span>
                </div>
              ))}
            </div>
          )}

          {details?.benefits?.length > 0 && (
            <div className="modal-section">
              <div className="modal-section-title"><Gift size={14} /> Benefits</div>
              {details.benefits.map((b, i) => (
                <div key={i} className="modal-item">
                  <strong>{b.type}</strong>: {b.value}
                  <div className="modal-item-desc">{b.description}</div>
                </div>
              ))}
            </div>
          )}

          {details?.documents?.length > 0 && (
            <div className="modal-section">
              <div className="modal-section-title"><FileText size={14} /> Required Documents</div>
              <div className="modal-docs-grid">
                {details.documents.map((d, i) => (
                  <div key={i} className="modal-doc-chip">{d.name}</div>
                ))}
              </div>
            </div>
          )}

          <a href={s.portal} target="_blank" rel="noreferrer" className="modal-portal-btn">
            <ExternalLink size={14} /> Official Portal
          </a>
        </div>
      </div>
    </div>
  );
};
