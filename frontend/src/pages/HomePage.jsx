import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, BookOpen, Clock, Palette, ArrowRight, Sparkles } from 'lucide-react';
import { useHistory } from '../context/HistoryContext';

const FEATURE_CARDS = [
  {
    to: '/chat',
    icon: MessageSquare,
    accent: 'purple',
    title: 'Start a New Project',
    description: 'Chat with Maya, your AI crochet assistant. Get custom patterns instantly.',
    cta: 'Start chatting',
    emoji: '✨',
  },
  {
    to: '/library',
    icon: BookOpen,
    accent: 'yellow',
    title: 'Browse Patterns',
    description: 'Explore our curated library of beginner to advanced crochet patterns.',
    cta: 'Browse library',
    emoji: '📚',
  },
  {
    to: '/history',
    icon: Clock,
    accent: 'pink',
    title: 'View History',
    description: 'Revisit your previously generated patterns and pick up where you left off.',
    cta: 'See history',
    emoji: '🕐',
  },
  {
    to: '/palettes',
    icon: Palette,
    accent: 'teal',
    title: 'Colour Palettes',
    description: 'Discover curated yarn colour combinations for your next project.',
    cta: 'Explore palettes',
    emoji: '🎨',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { history } = useHistory();

  return (
    <div className="page page--home">
      {/* Hero */}
      <div className="hero">
        <div className="hero-badge">
          <Sparkles size={13} />
          <span>Powered by Claude AI</span>
        </div>
        <h1 className="hero-title">
          Your Creative<br />Crochet Companion
        </h1>
        <p className="hero-subtitle">
          Generate custom patterns, explore colour inspiration, and bring your yarn ideas to life — all in one place.
        </p>
        <div className="hero-actions">
          <button className="btn btn--primary btn--lg" onClick={() => navigate('/chat')}>
            <MessageSquare size={17} />
            Start creating
          </button>
          <button className="btn btn--outline btn--lg" onClick={() => navigate('/library')}>
            Browse patterns
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-item">
          <span className="stat-value">{history.length}</span>
          <span className="stat-label">Patterns generated</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">24</span>
          <span className="stat-label">Library patterns</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">8</span>
          <span className="stat-label">Colour palettes</span>
        </div>
      </div>

      {/* Feature cards */}
      <div className="home-section">
        <h2 className="section-heading">What would you like to do?</h2>
        <div className="feature-grid">
          {FEATURE_CARDS.map(({ to, icon: Icon, accent, title, description, cta, emoji }) => (
            <button
              key={to}
              className={`feature-card feature-card--${accent}`}
              onClick={() => navigate(to)}
            >
              <div className="feature-card-header">
                <div className="feature-card-icon-wrap">
                  <Icon size={20} />
                </div>
                <span className="feature-card-emoji">{emoji}</span>
              </div>
              <h3 className="feature-card-title">{title}</h3>
              <p className="feature-card-desc">{description}</p>
              <div className="feature-card-cta">
                <span>{cta}</span>
                <ArrowRight size={15} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent patterns */}
      {history.length > 0 && (
        <div className="home-section">
          <div className="section-row">
            <h2 className="section-heading">Recent Patterns</h2>
            <button className="btn btn--ghost btn--sm" onClick={() => navigate('/history')}>
              View all <ArrowRight size={13} />
            </button>
          </div>
          <div className="recent-grid">
            {history.slice(0, 3).map(item => (
              <button key={item.id} className="recent-card" onClick={() => navigate('/history')}>
                <span className="recent-card-avatar">🧶</span>
                <div className="recent-card-body">
                  <p className="recent-card-title">{item.title}</p>
                  <p className="recent-card-date">
                    {new Date(item.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
                <ArrowRight size={14} className="recent-card-arrow" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
