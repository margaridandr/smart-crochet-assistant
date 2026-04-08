import React, { useState } from 'react';
import PatternCard from './PatternCard';
import { cleanMarkdown } from '../utils/cleanMarkdown';

function isPattern(content) {
  return /PATTERN:\s*.+/m.test(content) || /🔧\s+ADJUSTMENT/m.test(content);
}

export default function Message({ role, content, isStreaming, onAdjust, onAddToLibrary, isInLibrary }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback]         = useState('');
  const [addedToLibrary, setAddedToLibrary] = useState(false);

  const isAssistant = role === 'assistant';
  const hasPattern  = isAssistant && isPattern(content);
  const showAdjust  = isAssistant && !isStreaming && hasPattern && onAdjust;
  const alreadyInLibrary = isInLibrary ? isInLibrary(content) : false;
  const showLibraryBtn = isAssistant && !isStreaming && hasPattern && onAddToLibrary;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = feedback.trim();
    if (!trimmed) return;
    onAdjust(content, trimmed);
    setFeedback('');
    setFeedbackOpen(false);
  };

  const handleAddToLibrary = () => {
    onAddToLibrary(content);
    setAddedToLibrary(true);
  };

  // Pattern response → rich PatternCard
  if (hasPattern || (isAssistant && isStreaming && content.length > 40 && isPattern(content))) {
    return (
      <div className="msg msg--pattern">
        <PatternCard content={content} isStreaming={isStreaming} />

        {(showAdjust || showLibraryBtn) && (
          <div className="adjust-area">
            <div className="pattern-actions-row">
              {/* Add to Library */}
              {showLibraryBtn && (
                alreadyInLibrary || addedToLibrary ? (
                  <span className="in-library-badge">✓ In Library</span>
                ) : (
                  <button className="add-to-library-btn" onClick={handleAddToLibrary}>
                    📚 Add to Pattern Library
                  </button>
                )
              )}

              {/* Adjust pattern */}
              {showAdjust && !feedbackOpen && (
                <button className="adjust-toggle-btn" onClick={() => setFeedbackOpen(true)}>
                  ✏ Adjust this pattern
                </button>
              )}
            </div>

            {feedbackOpen && (
              <form className="adjust-form" onSubmit={handleSubmit} style={{ marginTop: '8px' }}>
                <input
                  className="adjust-input"
                  type="text"
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                  placeholder='e.g. "too tight", "too small", "confusing step 3"'
                  autoFocus
                />
                <div className="adjust-actions">
                  <button type="submit" className="adjust-submit-btn" disabled={!feedback.trim()}>
                    Apply
                  </button>
                  <button
                    type="button"
                    className="adjust-cancel-btn"
                    onClick={() => { setFeedbackOpen(false); setFeedback(''); }}
                  >
                    Cancel
                  </button>
                </div>
                <div className="adjust-chips">
                  {['Too tight', 'Too loose', 'Too small', 'Too big', 'Too hard', 'Confusing step'].map(chip => (
                    <button
                      key={chip}
                      type="button"
                      className="adjust-chip"
                      onClick={() => setFeedback(chip.toLowerCase())}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    );
  }

  // Conversation bubble (user or plain assistant)
  const displayContent = isAssistant ? cleanMarkdown(content) : content;
  return (
    <div className={`msg msg--${role}`}>
      <div className="msg-avatar">{role === 'user' ? '👤' : '🧶'}</div>
      <div className="msg-bubble">
        <div className="msg-text">
          {displayContent.split('\n').map((line, i, arr) => (
            <React.Fragment key={i}>
              {line}
              {i < arr.length - 1 && <br />}
            </React.Fragment>
          ))}
          {isStreaming && <span className="cursor">▌</span>}
        </div>
      </div>
    </div>
  );
}
