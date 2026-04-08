/**
 * Strips Markdown syntax from AI-generated text while preserving meaning
 * through plain-text formatting conventions.
 *
 * - Headings  (### Title)   → ALL CAPS  (conveys heading weight)
 * - Bold      (**text**)    → plain text (meaning conveyed by word choice)
 * - Italic    (*text*)      → plain text
 * - Underline (_text_)      → plain text
 * - Inline code (`text`)    → plain text
 * - Code fences (```)       → removed entirely
 * - MD bullets (* item)     → left as-is (• bullets already used in patterns)
 */
export function cleanMarkdown(text) {
  return text
    // Code fences — remove the fence lines entirely
    .replace(/^```[^\n]*$/gm, '')
    // Headings — preserve text, capitalise to signal importance
    .replace(/^#{1,6}\s+(.+)$/gm, (_, t) => t.toUpperCase())
    // Bold: **text** or __text__
    .replace(/\*\*(.+?)\*\*/gs, '$1')
    .replace(/__(.+?)__/gs, '$1')
    // Italic: *text* (single asterisk — only when surrounded by non-space)
    .replace(/(?<!\*)\*(?!\*|\s)(.+?)(?<!\s)\*(?!\*)/gs, '$1')
    // Italic: _text_ (only word-boundary underscores to avoid abbrev conflicts)
    .replace(/(?<![a-zA-Z0-9])_(?![\s_])(.+?)(?<![\s_])_(?![a-zA-Z0-9])/gs, '$1')
    // Inline code: `text`
    .replace(/`([^`\n]+)`/g, '$1')
    // Collapse any double-blank lines left by fence removal
    .replace(/\n{3,}/g, '\n\n');
}
