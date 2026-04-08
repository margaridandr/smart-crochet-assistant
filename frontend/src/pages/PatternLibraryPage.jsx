import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Trash2, X } from 'lucide-react';
import { PATTERNS, DIFFICULTY_LABELS } from '../data/patterns';
import { useHistory } from '../context/HistoryContext';
import PatternCard from '../components/PatternCard';

const DIFFICULTY_OPTIONS = ['all', 'beginner', 'intermediate', 'advanced'];
const TYPE_OPTIONS = ['all', 'hat', 'blanket', 'toy', 'bag', 'scarf', 'accessories'];

export default function PatternLibraryPage() {
  const [search, setSearch]           = useState('');
  const [difficulty, setDifficulty]   = useState('all');
  const [type, setType]               = useState('all');
  const [viewingPattern, setViewingPattern] = useState(null); // custom pattern content to view in modal
  const navigate = useNavigate();

  const { libraryPatterns, removeFromLibrary } = useHistory();

  const filtered = useMemo(() => {
    return PATTERNS.filter(p => {
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (type !== 'all' && p.type !== type) return false;
      if (search && !p.title.toLowerCase().includes(search.toLowerCase()) &&
          !p.description.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [search, difficulty, type]);

  // Filter custom patterns by search only (they have no difficulty/type metadata)
  const filteredCustom = useMemo(() => {
    if (!search) return libraryPatterns;
    return libraryPatterns.filter(p =>
      p.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, libraryPatterns]);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Pattern Library</h1>
        <p className="page-subtitle">Browse our curated collection of crochet patterns for every skill level</p>
      </div>

      {/* Search & filters */}
      <div className="library-toolbar">
        <div className="search-wrap">
          <Search size={16} className="search-icon" />
          <input
            className="search-input"
            placeholder="Search patterns…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-chips">
          {DIFFICULTY_OPTIONS.map(d => (
            <button
              key={d}
              className={`filter-chip ${difficulty === d ? 'filter-chip--active' : ''}`}
              onClick={() => setDifficulty(d)}
            >
              {d === 'all' ? 'All levels' : DIFFICULTY_LABELS[d]}
            </button>
          ))}
        </div>
        <div className="filter-chips">
          {TYPE_OPTIONS.map(t => (
            <button
              key={t}
              className={`filter-chip ${type === t ? 'filter-chip--active' : ''}`}
              onClick={() => setType(t)}
            >
              {t === 'all' ? 'All types' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* ── My AI Patterns section ─────────────────────────────────── */}
      {filteredCustom.length > 0 && (
        <div className="custom-patterns-section">
          <div className="section-row" style={{ marginBottom: '14px' }}>
            <h2 className="section-heading" style={{ marginBottom: 0 }}>
              ✨ My AI Patterns
            </h2>
            <span className="results-count" style={{ marginBottom: 0 }}>
              {filteredCustom.length} {filteredCustom.length === 1 ? 'pattern' : 'patterns'}
            </span>
          </div>
          <div className="pattern-lib-grid" style={{ marginBottom: '32px' }}>
            {filteredCustom.map(p => (
              <div key={p.id} className="lib-card lib-card--purple custom-lib-card">
                <div className="lib-card-header">
                  <span className="lib-card-emoji">{p.emoji}</span>
                  <span className="ai-generated-badge">AI Generated</span>
                </div>
                <h3 className="lib-card-title">{p.title}</h3>
                <p className="lib-card-desc" style={{ fontSize: '0.78rem', color: 'var(--color-text-subtle)' }}>
                  Saved {new Date(p.createdAt).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </p>
                <div className="custom-card-actions">
                  <button
                    className="lib-card-btn"
                    style={{ flex: 1 }}
                    onClick={() => setViewingPattern(p.content)}
                  >
                    <BookOpen size={14} />
                    View Pattern
                  </button>
                  <button
                    className="btn btn--ghost btn--sm remove-lib-btn"
                    onClick={() => removeFromLibrary(p.id)}
                    title="Remove from library"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Curated library ────────────────────────────────────────── */}
      <p className="results-count">
        {filtered.length} {filtered.length === 1 ? 'pattern' : 'patterns'}
      </p>

      {filtered.length > 0 ? (
        <div className="pattern-lib-grid">
          {filtered.map(p => (
            <div key={p.id} className={`lib-card lib-card--${p.color}`}>
              <div className="lib-card-header">
                <span className="lib-card-emoji">{p.emoji}</span>
                <span className={`difficulty-badge difficulty-badge--${p.difficulty}`}>
                  {DIFFICULTY_LABELS[p.difficulty]}
                </span>
              </div>
              <h3 className="lib-card-title">{p.title}</h3>
              <p className="lib-card-desc">{p.description}</p>
              <div className="lib-card-meta">
                <span className="lib-card-yarn">🧶 {p.yarn}</span>
                <span className="lib-card-time">⏱ {p.time}</span>
              </div>
              <div className="lib-card-stitches">
                {p.stitches.map(s => <span key={s} className="stitch-tag">{s}</span>)}
              </div>
              <button
                className="lib-card-btn"
                onClick={() => navigate(`/library/${p.id}`)}
              >
                <BookOpen size={14} />
                View Full Pattern
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-state-emoji">🔍</span>
          <h3 className="empty-state-title">No patterns found</h3>
          <p className="empty-state-desc">Try adjusting your search or filters.</p>
          <button className="btn btn--outline" onClick={() => { setSearch(''); setDifficulty('all'); setType('all'); }}>
            Clear filters
          </button>
        </div>
      )}

      {/* ── Pattern modal ───────────────────────────────────────────── */}
      {viewingPattern && (
        <div className="pattern-modal-overlay" onClick={() => setViewingPattern(null)}>
          <div className="pattern-modal" onClick={e => e.stopPropagation()}>
            <div className="pattern-modal-header">
              <p className="pattern-modal-title">AI Generated Pattern</p>
              <button
                className="pattern-modal-close"
                onClick={() => setViewingPattern(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="pattern-modal-body">
              <PatternCard content={viewingPattern} isStreaming={false} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
