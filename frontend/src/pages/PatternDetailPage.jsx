import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import PatternCard from '../components/PatternCard';
import { PATTERNS, DIFFICULTY_LABELS } from '../data/patterns';

const YARN_KEY_MAP = {
  'Worsted': 'worsted',
  'DK': 'dk',
  'Sport': 'sport',
  'Cotton': 'cotton',
  'Bulky': 'bulky',
  'Fingering': 'fingering',
};

function GeneratingSkeleton() {
  return (
    <div className="detail-skeleton">
      <div className="detail-skeleton-header">
        <span className="pc-streaming-text" style={{ fontSize: '0.85rem' }}>
          Generating your full pattern…
        </span>
        <span style={{ display: 'flex', gap: 4 }}>
          <span className="pc-dot" />
          <span className="pc-dot" />
          <span className="pc-dot" />
        </span>
      </div>
      <div className="chat-skeleton" style={{ borderRadius: '14px' }}>
        <div className="skel-header" />
        <div className="skel-section" />
        <div className="skel-line skel-line--80" />
        <div className="skel-line skel-line--65" />
        <div className="skel-line skel-line--90" />
        <div className="skel-line skel-line--50" />
        <div className="skel-section" />
        <div className="skel-line skel-line--75" />
        <div className="skel-line skel-line--60" />
        <div className="skel-line skel-line--80" />
        <div className="skel-section" />
        <div className="skel-line skel-line--70" />
        <div className="skel-line skel-line--85" />
      </div>
    </div>
  );
}

export default function PatternDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pattern = PATTERNS.find(p => p.id === parseInt(id, 10));

  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);

  const generate = useCallback(async () => {
    if (!pattern) return;
    setContent('');
    setError(null);
    setIsLoading(true);
    setIsStreaming(false);

    const prompt = `Generate a full crochet pattern for: "${pattern.title}". ${pattern.description} Please include all sections: Materials, Gauge, Abbreviations, Pattern Notes, Instructions (with every row/round written out), Finishing, and Tips.`;
    const yarnType = YARN_KEY_MAP[pattern.yarn] || null;

    try {
      const response = await fetch('/generate-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }],
          skillLevel: pattern.difficulty,
          yarnType,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      setIsLoading(false);
      setIsStreaming(true);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value, { stream: true }).split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6);
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            if (parsed.text) { accumulated += parsed.text; setContent(accumulated); }
          } catch (e) {
            if (e.message !== 'Unexpected end of JSON input') console.error('SSE parse error:', e);
          }
        }
      }

      setIsStreaming(false);
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
      setIsStreaming(false);
    }
  }, [pattern]);

  useEffect(() => {
    generate();
  }, [generate]);

  if (!pattern) {
    return (
      <div className="page">
        <div className="empty-state">
          <span className="empty-state-emoji">🔍</span>
          <h3 className="empty-state-title">Pattern not found</h3>
          <p className="empty-state-desc">This pattern doesn't exist in the library.</p>
          <button className="btn btn--outline" onClick={() => navigate('/library')}>
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {/* Back navigation */}
      <button
        className="btn btn--ghost btn--sm"
        onClick={() => navigate('/library')}
        style={{ marginBottom: '20px', paddingLeft: '6px' }}
      >
        <ArrowLeft size={15} />
        Pattern Library
      </button>

      {/* Static pattern header — shown immediately, no API needed */}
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

      {/* Generated pattern content */}
      <div className="detail-pattern-area">
        {(isLoading || (isStreaming && !content)) && <GeneratingSkeleton />}

        {error && (
          <div className="empty-state" style={{ padding: '40px 32px' }}>
            <span className="empty-state-emoji">⚠️</span>
            <h3 className="empty-state-title">Could not generate pattern</h3>
            <p className="empty-state-desc">{error}</p>
            <p className="empty-state-desc" style={{ fontSize: '0.78rem', marginBottom: 0 }}>
              Make sure the backend is running and your API key is set in backend/.env
            </p>
            <button className="btn btn--outline" onClick={generate} style={{ marginTop: '8px' }}>
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        )}

        {content && (
          <PatternCard content={content} isStreaming={isStreaming} />
        )}
      </div>
    </div>
  );
}
