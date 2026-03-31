import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Eye, MessageSquare, Clock } from 'lucide-react';
import { useHistory } from '../context/HistoryContext';
import PatternCard from '../components/PatternCard';

export default function HistoryPage() {
  const { history, removeFromHistory, clearHistory } = useHistory();
  const [viewing, setViewing] = useState(null);
  const navigate = useNavigate();

  if (viewing) {
    const item = history.find(h => h.id === viewing);
    return (
      <div className="page">
        <div className="page-header">
          <button className="btn btn--ghost btn--sm" onClick={() => setViewing(null)}>
            ← Back to history
          </button>
        </div>
        {item ? (
          <PatternCard content={item.content} />
        ) : (
          <p>Pattern not found.</p>
        )}
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My History</h1>
          <p className="page-subtitle">Patterns you've generated with the AI assistant</p>
        </div>
        {history.length > 0 && (
          <button className="btn btn--ghost btn--sm" onClick={clearHistory}>
            <Trash2 size={14} />
            Clear all
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-emoji">📭</span>
          <h3 className="empty-state-title">No patterns yet</h3>
          <p className="empty-state-desc">
            Patterns you generate with the AI assistant will appear here automatically.
          </p>
          <button className="btn btn--primary" onClick={() => navigate('/chat')}>
            <MessageSquare size={16} />
            Start generating
          </button>
        </div>
      ) : (
        <div className="history-grid">
          {history.map(item => (
            <div key={item.id} className="history-card">
              <div className="history-card-icon">🧶</div>
              <div className="history-card-body">
                <h3 className="history-card-title">{item.title}</h3>
                <div className="history-card-meta">
                  <Clock size={13} />
                  <span>
                    {new Date(item.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </span>
                </div>
                <p className="history-card-preview">
                  {item.content.slice(0, 120).replace(/[━─═\n]/g, ' ').trim()}…
                </p>
              </div>
              <div className="history-card-actions">
                <button
                  className="btn btn--outline btn--sm"
                  onClick={() => setViewing(item.id)}
                >
                  <Eye size={14} />
                  View
                </button>
                <button
                  className="btn btn--ghost btn--sm btn--danger"
                  onClick={() => removeFromHistory(item.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
