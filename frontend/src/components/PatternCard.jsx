import React, { useState } from 'react';
import {
  Package, Ruler, BookMarked, FileText, List, Scissors,
  Clock, Lightbulb, ChevronDown, ChevronUp, Wrench,
} from 'lucide-react';
import { cleanMarkdown } from '../utils/cleanMarkdown';

// ─── Parser ──────────────────────────────────────────────────────────────────

const SECTION_DEFS = [
  { emoji: '📦', key: 'materials',     label: 'Materials',               icon: Package,    color: 'yellow'  },
  { emoji: '📐', key: 'gauge',         label: 'Gauge',                   icon: Ruler,      color: 'blue'    },
  { emoji: '📖', key: 'abbreviations', label: 'Abbreviations',           icon: BookMarked, color: 'gray'    },
  { emoji: '📝', key: 'notes',         label: 'Pattern Notes',           icon: FileText,   color: 'green'   },
  { emoji: '🧶', key: 'instructions',  label: 'Instructions',            icon: List,       color: 'purple'  },
  { emoji: '✂', key: 'finishing',     label: 'Finishing',               icon: Scissors,   color: 'orange'  },
  { emoji: '⏱', key: 'time',          label: 'Estimated Time',          icon: Clock,      color: 'teal'    },
  { emoji: '💡', key: 'tips',          label: 'Tips & Troubleshooting',  icon: Lightbulb,  color: 'pink'    },
  { emoji: '🔧', key: 'adjustment',    label: 'Adjustment',              icon: Wrench,     color: 'amber'   },
];

const EMOJI_SET = new Set(SECTION_DEFS.map(s => s.emoji));
const EMOJI_TO_DEF = Object.fromEntries(SECTION_DEFS.map(s => [s.emoji, s]));

// Normalize text from the model: strip variation selectors so emoji match our constants,
// then strip any Markdown syntax the model may have used.
function normalizeText(text) {
  const noVariants = text.split('\uFE0F').join('').split('\uFE0E').join('');
  return cleanMarkdown(noVariants);
}

function parsePattern(rawText) {
  const text = normalizeText(rawText);
  const result = {
    isAdjustment: /🔧\s+ADJUSTMENT/m.test(text),
    title: 'Crochet Pattern',
    meta: '',
    sections: [],
    raw: text,
  };

  // Title & meta
  const titleM = text.match(/PATTERN:\s*(.+)/i);
  if (titleM) result.title = titleM[1].trim();
  const metaM = text.match(/Skill Level:\s*([^\n]+)/i);
  if (metaM) result.meta = metaM[1].trim();

  const lines = text.split('\n');
  let currentEmoji = null;
  let currentLines = [];

  const flush = () => {
    if (currentEmoji && EMOJI_TO_DEF[currentEmoji]) {
      const content = currentLines.join('\n').trim();
      if (content) {
        result.sections.push({ ...EMOJI_TO_DEF[currentEmoji], content });
      }
    }
    currentLines = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { currentLines.push(''); continue; }

    // Check for section start
    let found = null;
    for (const emoji of EMOJI_SET) {
      if (trimmed.startsWith(emoji)) { found = emoji; break; }
    }
    if (found) { flush(); currentEmoji = found; continue; }

    if (currentEmoji) {
      // Skip divider lines
      if (/^[━─═\-]{3,}$/.test(trimmed)) continue;
      // Skip ━━ UPDATED: wrappers — treat as sub-header
      const updatedM = trimmed.match(/^━+\s*UPDATED:\s+(.+?)\s*━*$/);
      if (updatedM) {
        currentLines.push(`__UPDATED__${updatedM[1]}`);
        continue;
      }
      currentLines.push(line);
    }
  }
  flush();

  return result;
}

// ─── Stitch count highlighter ─────────────────────────────────────────────────

const STITCH_RE = /\(\d+\s*(?:sts?|sc|dc|hdc|tr|ch)[^)]*\)/g;

function withStitchHighlights(text) {
  const parts = [];
  let last = 0, m;
  const re = new RegExp(STITCH_RE.source, 'g');
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<span key={m.index} className="pc-stitch-pill">{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length > 1 ? parts : text;
}

// ─── Section content renderers ────────────────────────────────────────────────

const ROW_RE = /^(Row|Rnd|Round|R)\s+(\d+[a-zA-Z]?):\s*(.+)/i;
const BULLET_RE = /^[•·]\s+(.*)/;
const NUMBERED_RE = /^(\d+)\.\s+(.*)/;
const FIELD_RE = /^(Feedback|Category|Change made|Impact)\s*:\s*(.*)/;

function renderLines(lines) {
  const elements = [];
  let bullets = [];

  const flushBullets = (key) => {
    if (!bullets.length) return;
    elements.push(
      <ul key={`ul-${key}`} className="pc-bullet-list">
        {bullets.map((b, i) => <li key={i}>{withStitchHighlights(b)}</li>)}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) { flushBullets(i); return; }

    // Updated sub-section banner
    if (trimmed.startsWith('__UPDATED__')) {
      flushBullets(i);
      elements.push(
        <div key={i} className="pc-updated-banner">
          <span className="pc-updated-label">UPDATED</span>
          <span className="pc-updated-name">{trimmed.slice(11)}</span>
        </div>
      );
      return;
    }

    // Adjustment field
    const fieldM = FIELD_RE.exec(trimmed);
    if (fieldM) {
      flushBullets(i);
      elements.push(
        <div key={i} className="pc-adj-field">
          <span className="pc-adj-key">{fieldM[1]}</span>
          <span className="pc-adj-val">{withStitchHighlights(fieldM[2])}</span>
        </div>
      );
      return;
    }

    // Row / Round
    const rowM = ROW_RE.exec(trimmed);
    if (rowM) {
      flushBullets(i);
      elements.push(
        <div key={i} className="pc-row">
          <span className="pc-row-badge">{rowM[1]} {rowM[2]}</span>
          <span className="pc-row-text">{withStitchHighlights(rowM[3])}</span>
        </div>
      );
      return;
    }

    // Bullet
    const bulletM = BULLET_RE.exec(trimmed);
    if (bulletM) { bullets.push(bulletM[1]); return; }

    // Numbered step
    const numM = NUMBERED_RE.exec(trimmed);
    if (numM) {
      flushBullets(i);
      elements.push(
        <div key={i} className="pc-numbered">
          <span className="pc-num-badge">{numM[1]}</span>
          <span className="pc-num-text">{withStitchHighlights(numM[2])}</span>
        </div>
      );
      return;
    }

    // All-caps sub-heading
    if (/^[A-Z][A-Z\s\/&]{2,}$/.test(trimmed) && trimmed.length < 60) {
      flushBullets(i);
      elements.push(<p key={i} className="pc-subheading">{trimmed}</p>);
      return;
    }

    // Plain text
    flushBullets(i);
    elements.push(<p key={i} className="pc-line">{withStitchHighlights(trimmed)}</p>);
  });

  flushBullets('end');
  return elements;
}

// ─── Section card ─────────────────────────────────────────────────────────────

function SectionCard({ section, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  const { label, icon: Icon, color, content } = section;
  const lines = content.split('\n');

  return (
    <div className={`pc-section pc-section--${color}`}>
      <button className="pc-section-header" onClick={() => setOpen(o => !o)}>
        <div className="pc-section-title">
          <Icon size={15} className="pc-section-icon" />
          <span>{label}</span>
        </div>
        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>
      {open && (
        <div className="pc-section-body">
          {renderLines(lines)}
        </div>
      )}
    </div>
  );
}

// ─── Main PatternCard ─────────────────────────────────────────────────────────

export default function PatternCard({ content, isStreaming }) {
  const parsed = parsePattern(content);

  // Section display order — collapse abbreviations & gauge by default
  const collapsedByDefault = new Set(['abbreviations', 'gauge']);

  return (
    <div className={`pattern-card ${parsed.isAdjustment ? 'pattern-card--adjustment' : ''}`}>
      {/* Header */}
      {!parsed.isAdjustment && (
        <div className="pc-header">
          <div className="pc-header-badge">
            {parsed.isAdjustment ? '🔧 Adjustment' : '🧶 Pattern'}
          </div>
          <h2 className="pc-title">{parsed.title}</h2>
          {parsed.meta && <p className="pc-meta">{parsed.meta}</p>}
        </div>
      )}

      {parsed.isAdjustment && (
        <div className="pc-header pc-header--adj">
          <div className="pc-header-badge pc-header-badge--adj">🔧 Pattern Adjusted</div>
          <h2 className="pc-title">{parsed.title}</h2>
        </div>
      )}

      {/* Sections */}
      <div className="pc-sections">
        {parsed.sections.map((section, i) => (
          <SectionCard
            key={`${section.key}-${i}`}
            section={section}
            defaultOpen={!collapsedByDefault.has(section.key)}
          />
        ))}
      </div>

      {isStreaming && (
        <div className="pc-streaming-indicator">
          <span className="pc-dot" /><span className="pc-dot" /><span className="pc-dot" />
          <span className="pc-streaming-text">Generating…</span>
        </div>
      )}
    </div>
  );
}
