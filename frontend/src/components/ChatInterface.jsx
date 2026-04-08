import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import Message from './Message';
import { useHistory } from '../context/HistoryContext';

// ─── Static config ────────────────────────────────────────────────────────────

const SKILL_LEVELS = [
  { key: 'beginner',     label: 'Beginner',     icon: '🌱' },
  { key: 'intermediate', label: 'Intermediate', icon: '🌿' },
  { key: 'advanced',     label: 'Advanced',     icon: '🌳' },
];

const YARN_TYPES = [
  { key: '',            label: 'Any yarn' },
  { key: 'fingering',   label: 'Fingering / Sock' },
  { key: 'sport',       label: 'Sport' },
  { key: 'dk',          label: 'DK / Light Worsted' },
  { key: 'worsted',     label: 'Worsted' },
  { key: 'bulky',       label: 'Bulky' },
  { key: 'super_bulky', label: 'Super Bulky' },
  { key: 'cotton',      label: 'Cotton' },
  { key: 'novelty',     label: 'Novelty / Specialty' },
];

const SUGGESTIONS = [
  'A cosy winter beanie for an adult',
  'A small amigurumi teddy bear',
  'A granny square blanket in pastel colours',
  'Fingerless gloves',
  'A market tote bag',
];

const WELCOME = "Hi! I'm Maya, your crochet assistant 🧶\n\nTell me what you'd like to make — a hat, a toy, a blanket, anything. If I need a few more details I'll ask, otherwise I'll jump straight into a full pattern.\n\nWhat shall we make today?";

function isPattern(content) {
  return /PATTERN:\s*.+/m.test(content) || /🔧\s+ADJUSTMENT/m.test(content);
}

function LoadingSkeleton() {
  return (
    <div className="chat-skeleton-wrap">
      <div className="chat-skeleton-avatar">🧶</div>
      <div className="chat-skeleton">
        <div className="skel-header" />
        <div className="skel-line skel-line--80" />
        <div className="skel-line skel-line--65" />
        <div className="skel-line skel-line--90" />
        <div className="skel-line skel-line--50" />
        <div className="skel-section" />
        <div className="skel-line skel-line--75" />
        <div className="skel-line skel-line--60" />
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ChatInterface({ initialPrompt = null }) {
  const initialMessages = [{ role: 'assistant', content: WELCOME }];
  const { addToHistory, addToLibrary, isInLibrary } = useHistory();

  const [messages, setMessages]     = useState(initialMessages);
  const [input, setInput]           = useState('');
  const [skillLevel, setSkillLevel] = useState('beginner');
  const [yarnType, setYarnType]     = useState('');
  const [isLoading, setIsLoading]   = useState(false);
  const [streaming, setStreaming]   = useState('');

  const messagesEndRef = useRef(null);
  const textareaRef    = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height =
            Math.min(textareaRef.current.scrollHeight, 130) + 'px';
          textareaRef.current.focus();
          const len = textareaRef.current.value.length;
          textareaRef.current.setSelectionRange(len, len);
        }
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Adjust pattern ────────────────────────────────────────────────────────

  const adjustPattern = async (pattern, feedback) => {
    if (isLoading) return;
    const userMsg      = { role: 'user', content: `Adjust: ${feedback}` };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setStreaming('');
    setIsLoading(true);

    try {
      const response = await fetch('/adjust-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pattern, feedback, skillLevel, yarnType: yarnType || null }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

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
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) { accumulated += parsed.text; setStreaming(accumulated); }
          } catch (e) {
            if (e.message !== 'Unexpected end of JSON input') console.error('SSE parse error:', e);
          }
        }
      }

      if (isPattern(accumulated)) addToHistory(accumulated);
      setMessages(prev => [...prev, { role: 'assistant', content: accumulated }]);
      setStreaming('');
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Adjustment failed: ${error.message}` }]);
      setStreaming('');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Reset ─────────────────────────────────────────────────────────────────

  const resetConversation = useCallback(() => {
    setMessages(initialMessages);
    setInput('');
    setStreaming('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Send message ──────────────────────────────────────────────────────────

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || isLoading) return;

    const userMsg      = { role: 'user', content: userText };
    const nextMessages = [...messages, userMsg];

    setMessages(nextMessages);
    setInput('');
    setStreaming('');
    setIsLoading(true);

    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    const apiMessages = nextMessages
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(({ role, content }) => ({ role, content }));

    try {
      const response = await fetch('/generate-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, skillLevel, yarnType: yarnType || null }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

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
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) { accumulated += parsed.text; setStreaming(accumulated); }
          } catch (e) {
            if (e.message !== 'Unexpected end of JSON input') console.error('SSE parse error:', e);
          }
        }
      }

      if (isPattern(accumulated)) addToHistory(accumulated);
      setMessages(prev => [...prev, { role: 'assistant', content: accumulated }]);
      setStreaming('');
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Something went wrong: ${error.message}\n\nMake sure the backend is running and your API key is set in backend/.env`,
      }]);
      setStreaming('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleTextareaChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 130) + 'px';
  };

  const isFirstTurn = messages.length === 1;

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="chat-page">
      {/* Page title bar */}
      <div className="chat-header">
        <div className="chat-header-left">
          <h1 className="chat-title">
            <Sparkles size={18} className="chat-title-icon" />
            AI Assistant
          </h1>
          <p className="chat-subtitle">Chat with Maya to get a custom pattern</p>
        </div>
        {!isFirstTurn && (
          <button className="btn btn--ghost btn--sm" onClick={resetConversation} disabled={isLoading}>
            ↺ New conversation
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="chat-controls">
        <div className="chat-control-group">
          <span className="chat-control-label">Skill level</span>
          <div className="skill-buttons">
            {SKILL_LEVELS.map(({ key, label, icon }) => (
              <button
                key={key}
                className={`skill-btn ${skillLevel === key ? 'skill-btn--active' : ''}`}
                onClick={() => setSkillLevel(key)}
                disabled={isLoading}
              >
                <span>{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="chat-control-group">
          <span className="chat-control-label">Yarn type</span>
          <select
            className="yarn-select"
            value={yarnType}
            onChange={e => setYarnType(e.target.value)}
            disabled={isLoading}
          >
            {YARN_TYPES.map(({ key, label }) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <Message
            key={i}
            role={msg.role}
            content={msg.content}
            isStreaming={false}
            onAdjust={adjustPattern}
            onAddToLibrary={addToLibrary}
            isInLibrary={isInLibrary}
          />
        ))}

        {streaming && (
          <Message role="assistant" content={streaming} isStreaming={true} />
        )}

        {isLoading && !streaming && <LoadingSkeleton />}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions (first turn only) */}
      {isFirstTurn && !isLoading && (
        <div className="chat-suggestions">
          <p className="chat-suggestions-label">Try one of these</p>
          <div className="chat-suggestions-grid">
            {SUGGESTIONS.map((s, i) => (
              <button key={i} className="suggestion-chip" onClick={() => sendMessage(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="chat-input-area">
        <div className="chat-input-wrap">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={isFirstTurn ? 'Describe what you want to crochet…' : 'Reply or ask a follow-up…'}
            rows={1}
            disabled={isLoading}
            className="chat-textarea"
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            className="chat-send-btn"
            aria-label="Send message"
          >
            {isLoading ? (
              <span className="spinner" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="18" height="18">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </div>
        <p className="chat-hint">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
