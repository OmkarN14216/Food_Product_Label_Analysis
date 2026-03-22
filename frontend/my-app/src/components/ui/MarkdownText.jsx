/**
 * MarkdownText — renders Gemini's markdown responses as styled HTML.
 * Handles: **bold**, *italic*, bullet lists, numbered lists, inline code.
 * Lightweight — no external library needed.
 */
export default function MarkdownText({ content, color = '#bccbb9' }) {
  if (!content) return null

  const lines = content.split('\n')
  const elements = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // ── Blank line ──
    if (!line.trim()) {
      elements.push(<div key={i} style={{ height: '8px' }} />)
      i++
      continue
    }

    // ── Bullet list item: lines starting with * or - ──
    if (/^[\*\-]\s+/.test(line)) {
      const listItems = []
      while (i < lines.length && /^[\*\-]\s+/.test(lines[i])) {
        listItems.push(
          <li key={i} style={{
            fontFamily: 'Manrope, sans-serif', fontSize: '14px',
            lineHeight: 1.65, color, marginBottom: '4px',
          }}>
            {renderInline(lines[i].replace(/^[\*\-]\s+/, ''))}
          </li>
        )
        i++
      }
      elements.push(
        <ul key={`ul-${i}`} style={{ paddingLeft: '20px', margin: '6px 0', listStyleType: 'disc' }}>
          {listItems}
        </ul>
      )
      continue
    }

    // ── Numbered list item ──
    if (/^\d+\.\s+/.test(line)) {
      const listItems = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        listItems.push(
          <li key={i} style={{
            fontFamily: 'Manrope, sans-serif', fontSize: '14px',
            lineHeight: 1.65, color, marginBottom: '4px',
          }}>
            {renderInline(lines[i].replace(/^\d+\.\s+/, ''))}
          </li>
        )
        i++
      }
      elements.push(
        <ol key={`ol-${i}`} style={{ paddingLeft: '20px', margin: '6px 0', listStyleType: 'decimal' }}>
          {listItems}
        </ol>
      )
      continue
    }

    // ── Regular paragraph ──
    elements.push(
      <p key={i} style={{
        fontFamily: 'Manrope, sans-serif', fontSize: '14px',
        lineHeight: 1.65, color, margin: '0 0 4px',
      }}>
        {renderInline(line)}
      </p>
    )
    i++
  }

  return <div>{elements}</div>
}

/**
 * Renders inline markdown: **bold**, *italic*, `code`
 * Returns an array of React elements.
 */
function renderInline(text) {
  const parts = []
  // Match **bold**, *italic*, or `code` in order
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    // Text before the match
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    if (match[0].startsWith('**')) {
      // Bold
      parts.push(
        <strong key={match.index} style={{ fontWeight: 700, color: 'inherit' }}>
          {match[2]}
        </strong>
      )
    } else if (match[0].startsWith('*')) {
      // Italic
      parts.push(
        <em key={match.index} style={{ fontStyle: 'italic', color: 'inherit' }}>
          {match[3]}
        </em>
      )
    } else if (match[0].startsWith('`')) {
      // Inline code
      parts.push(
        <code key={match.index} style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '12px',
          backgroundColor: 'rgba(75,226,119,0.1)',
          color: '#4be277',
          padding: '1px 5px',
          borderRadius: '4px',
        }}>
          {match[4]}
        </code>
      )
    }

    lastIndex = regex.lastIndex
  }

  // Remaining text after last match
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.length > 0 ? parts : text
}