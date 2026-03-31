import React from 'react';

/**
 * Parses and renders a structured crochet pattern with visual hierarchy.
 * Handles the Maya pattern format: emoji section headers, row/round instructions,
 * stitch counts, bullets, and the title banner.
 */

// Matches "Row/Rnd N:" or "Round N:" or "Row N:" at the start of a line
const ROW_RE = /^(Row|Rnd|Round|R)\s+(\d+[a-z]?):\s*(.+)/i;
// Matches "(XX sts)" or "(XX sc)" anywhere in a line
const STITCH_COUNT_RE = /\((\d+\s+(?:sts?|sc|dc|hdc|tr|ch)[^)]*)\)/g;
// Matches "━━━...━━━" title/divider lines
const DIVIDER_RE = /^[━─═\-]{3,}/;
// Emoji-led section headers like "📦 MATERIALS", "🧶 INSTRUCTIONS", etc.
const SECTION_HEADER_RE = /^([📦📐📖📝🧶✂⏱💡🔧])\s+(.+)/u;
// Sub-section headers in ALL CAPS (e.g. "FOUNDATION", "BODY / CROWN")
const SUBSECTION_RE = /^([A-Z][A-Z\s\/&]{3,})$/;
// Bullet lines
const BULLET_RE = /^[•·]\s+(.+)/;
// Numbered list items "1. Step"
const NUMBERED_RE = /^(\d+)\.\s+(.+)/;
// ━━ UPDATED: [SECTION NAME] ━━ wrappers (adjustment responses)
const UPDATED_SECTION_RE = /^━+\s+UPDATED:\s+(.+?)\s+━+/;
// 🔧 ADJUSTMENT block marker
const ADJUSTMENT_RE = /^🔧\s+ADJUSTMENT/;
// Adjustment field lines: "Feedback   : ..."  "Category   : ..."
const ADJUSTMENT_FIELD_RE = /^(Feedback|Category|Change made|Impact)\s*:\s*(.+)/;
// "──────" thin divider lines
const THIN_DIVIDER_RE = /^[─\-]{3,}$/;

function highlightStitchCounts(text) {
  const parts = [];
  let last = 0;
  let match;
  const re = new RegExp(STITCH_COUNT_RE.source, 'g');
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(<span key={match.index} className="stitch-count">{match[0]}</span>);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length > 1 ? parts : text;
}

export default function PatternRenderer({ content, isStreaming }) {
  const lines = content.split('\n');
  const elements = [];
  let i = 0;
  let bulletBuffer = [];

  const flushBullets = (key) => {
    if (bulletBuffer.length === 0) return;
    elements.push(
      <ul key={`ul-${key}`} className="pattern-bullets">
        {bulletBuffer.map((item, idx) => (
          <li key={idx}>{highlightStitchCounts(item)}</li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Empty line
    if (!trimmed) {
      flushBullets(i);
      // Only add spacer if prev element wasn't already a spacer
      const last = elements[elements.length - 1];
      if (last && last.type !== 'div') {
        elements.push(<div key={`sp-${i}`} className="pattern-spacer" />);
      }
      i++;
      continue;
    }

    // Title banner lines (━━━ PATTERN: ... ━━━)
    if (DIVIDER_RE.test(trimmed) && trimmed.includes('━')) {
      flushBullets(i);
      // Check if it's the title line (next line might have PATTERN:)
      elements.push(<div key={`div-${i}`} className="pattern-banner-line" />);
      i++;
      continue;
    }

    // Thin divider ──────
    if (THIN_DIVIDER_RE.test(trimmed)) {
      flushBullets(i);
      i++;
      continue; // suppress thin dividers — sections provide enough separation
    }

    // PATTERN: [title] line
    if (/^PATTERN:\s*/i.test(trimmed)) {
      flushBullets(i);
      const title = trimmed.replace(/^PATTERN:\s*/i, '');
      elements.push(
        <div key={`title-${i}`} className="pattern-title">
          <span className="pattern-title-label">PATTERN</span>
          <span className="pattern-title-text">{title}</span>
        </div>
      );
      i++;
      continue;
    }

    // Skill Level / Yarn meta line (often after the title)
    if (/^Skill Level:/i.test(trimmed)) {
      flushBullets(i);
      elements.push(
        <div key={`meta-${i}`} className="pattern-meta">{trimmed}</div>
      );
      i++;
      continue;
    }

    // 🔧 ADJUSTMENT header
    if (ADJUSTMENT_RE.test(trimmed)) {
      flushBullets(i);
      elements.push(
        <div key={`adj-${i}`} className="pattern-adjustment-header">
          {trimmed}
        </div>
      );
      i++;
      continue;
    }

    // ━━ UPDATED: [SECTION] ━━
    const updatedMatch = UPDATED_SECTION_RE.exec(trimmed);
    if (updatedMatch) {
      flushBullets(i);
      elements.push(
        <div key={`upd-${i}`} className="pattern-updated-section">
          <span className="pattern-updated-label">UPDATED</span>
          <span className="pattern-updated-name">{updatedMatch[1]}</span>
        </div>
      );
      i++;
      continue;
    }

    // Adjustment field lines
    const adjFieldMatch = ADJUSTMENT_FIELD_RE.exec(trimmed);
    if (adjFieldMatch) {
      flushBullets(i);
      elements.push(
        <div key={`af-${i}`} className="pattern-adjustment-field">
          <span className="pattern-adjustment-key">{adjFieldMatch[1]}</span>
          <span className="pattern-adjustment-value">{highlightStitchCounts(adjFieldMatch[2])}</span>
        </div>
      );
      i++;
      continue;
    }

    // Emoji section headers
    const sectionMatch = SECTION_HEADER_RE.exec(trimmed);
    if (sectionMatch) {
      flushBullets(i);
      elements.push(
        <div key={`sec-${i}`} className="pattern-section-header">
          <span className="pattern-section-icon">{sectionMatch[1]}</span>
          <span className="pattern-section-name">{sectionMatch[2]}</span>
        </div>
      );
      i++;
      continue;
    }

    // Sub-section headings in ALL CAPS
    const subMatch = SUBSECTION_RE.exec(trimmed);
    if (subMatch && trimmed.length < 60) {
      flushBullets(i);
      elements.push(
        <div key={`sub-${i}`} className="pattern-subsection">{trimmed}</div>
      );
      i++;
      continue;
    }

    // Row / Round instructions
    const rowMatch = ROW_RE.exec(trimmed);
    if (rowMatch) {
      flushBullets(i);
      const [, prefix, num, instruction] = rowMatch;
      elements.push(
        <div key={`row-${i}`} className="pattern-row">
          <span className="pattern-row-badge">{prefix} {num}</span>
          <span className="pattern-row-text">{highlightStitchCounts(instruction)}</span>
        </div>
      );
      i++;
      continue;
    }

    // Bullet items
    const bulletMatch = BULLET_RE.exec(trimmed);
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1]);
      i++;
      continue;
    }

    // Numbered list items
    const numMatch = NUMBERED_RE.exec(trimmed);
    if (numMatch) {
      flushBullets(i);
      elements.push(
        <div key={`num-${i}`} className="pattern-numbered-item">
          <span className="pattern-num-badge">{numMatch[1]}</span>
          <span className="pattern-num-text">{highlightStitchCounts(numMatch[2])}</span>
        </div>
      );
      i++;
      continue;
    }

    // Default: plain paragraph line
    flushBullets(i);
    elements.push(
      <p key={`p-${i}`} className="pattern-line">{highlightStitchCounts(trimmed)}</p>
    );
    i++;
  }

  flushBullets('end');

  if (isStreaming) {
    elements.push(<span key="cursor" className="cursor">▌</span>);
  }

  return <div className="pattern-renderer">{elements}</div>;
}
