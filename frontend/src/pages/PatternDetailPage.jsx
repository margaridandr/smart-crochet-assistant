import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PatternCard from '../components/PatternCard';
import { PATTERNS, DIFFICULTY_LABELS } from '../data/patterns';

export default function PatternDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pattern = PATTERNS.find(p => p.id === parseInt(id, 10));

  if (!pattern) {
    return (
      <div className="page">
        <div className="empty-state">
          <span className="empty-state-emoji">🔍</span>
          <h3 className="empty-state-title">Pattern not found</h3>
          <p className="empty-state-desc">This pattern does not exist in the library.</p>
          <button className="btn btn--outline" onClick={() => navigate('/library')}>
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <button
        className="btn btn--ghost btn--sm"
        onClick={() => navigate('/library')}
        style={{ marginBottom: '20px', paddingLeft: '6px' }}
      >
        <ArrowLeft size={15} />
        Pattern Library
      </button>

      {/* Static header */}
      <div className={`pattern-detail-header pattern-detail-header--${pattern.color}`}>
        <div className="pdh-top">
          <span className="pdh-emoji">{pattern.emoji}</span>
          <span className={`difficulty-badge difficulty-badge--${pattern.difficulty}`}>
            {DIFFICULTY_LABELS[pattern.difficulty]}
          </span>
        </div>
        <h1 className="pdh-title">{pattern.title}</h1>
        <p className="pdh-desc">{pattern.description}</p>
        <div className="pdh-meta">
          <span className="pdh-chip">🧶 {pattern.yarn}</span>
          <span className="pdh-chip">⏱ {pattern.time}</span>
        </div>
        <div className="lib-card-stitches">
          {pattern.stitches.map(s => (
            <span key={s} className="stitch-tag">{s}</span>
          ))}
        </div>
      </div>

      {/* Full pattern content */}
      <div className="detail-pattern-area">
        <PatternCard content={pattern.content} isStreaming={false} />
      </div>
    </div>
  );
}
