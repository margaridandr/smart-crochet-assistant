import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen } from 'lucide-react';
import { PATTERNS, DIFFICULTY_LABELS } from '../data/patterns';

const DIFFICULTY_OPTIONS = ['all', 'beginner', 'intermediate', 'advanced'];
const TYPE_OPTIONS = ['all', 'hat', 'blanket', 'toy', 'bag', 'scarf', 'accessories'];

export default function PatternLibraryPage() {
  const [search, setSearch]           = useState('');
  const [difficulty, setDifficulty]   = useState('all');
  const [type, setType]               = useState('all');
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    return PATTERNS.filter(p => {
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (type !== 'all' && p.type !== type) return false;
      if (search && !p.title.toLowerCase().includes(search.toLowerCase()) &&
          !p.description.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [search, difficulty, type]);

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

      {/* Results count */}
      <p className="results-count">
        {filtered.length} {filtered.length === 1 ? 'pattern' : 'patterns'}
      </p>

      {/* Pattern grid */}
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
    </div>
  );
}
