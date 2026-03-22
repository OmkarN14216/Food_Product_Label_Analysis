import { useState, useRef, useEffect } from 'react'
import MarkdownText from '../ui/MarkdownText.jsx'

const SUGGESTED_QUESTIONS = [
  'Is this safe to eat daily?',
  'What are the worst ingredients?',
  'Is this good for weight loss?',
  'What does the grade mean?',
  'Are there healthier alternatives?',
]

export default function ResultsChat({ labelData, analysis }) {
  const [messages,  setMessages]  = useState([])
  const [input,     setInput]     = useState('')
  const [streaming, setStreaming] = useState(false)
  const [open,      setOpen]      = useState(false)
  const bottomRef  = useRef(null)
  const inputRef   = useRef(null)

  // Auto scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input when chat opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100)
  }, [open])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || streaming) return

    setInput('')

    // Add user message
    const userMsg = { role: 'user', content: msg, id: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setStreaming(true)

    // Add empty assistant message that we'll stream into
    const assistantId = Date.now() + 1
    setMessages(prev => [...prev, { role: 'assistant', content: '', id: assistantId, streaming: true }])

    try {
      // Build history excluding the current user message (backend adds it)
      const history = [...messages].map(m => ({
        role:    m.role,
        content: m.content,
      }))

      const res = await fetch('/api/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message:   msg,
          history,
          labelData,
          analysis,
        }),
      })

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer    = ''
      let fullText  = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop()

        for (const part of parts) {
          const eventMatch = part.match(/event:\s*(.+)/)
          const dataMatch  = part.match(/data:\s*(.+)/)
          if (!eventMatch || !dataMatch) continue

          const event = eventMatch[1].trim()
          let data
          try { data = JSON.parse(dataMatch[1]) } catch { continue }

          if (event === 'chunk') {
            fullText += data.text
            // Update the streaming assistant message
            setMessages(prev => prev.map(m =>
              m.id === assistantId
                ? { ...m, content: fullText }
                : m
            ))
          }

          if (event === 'error') {
            setMessages(prev => prev.map(m =>
              m.id === assistantId
                ? { ...m, content: `Sorry, something went wrong: ${data.message}`, streaming: false }
                : m
            ))
          }

          if (event === 'complete') {
            setMessages(prev => prev.map(m =>
              m.id === assistantId ? { ...m, streaming: false } : m
            ))
          }
        }
      }
    } catch (err) {
      setMessages(prev => prev.map(m =>
        m.streaming
          ? { ...m, content: 'Network error — is the backend running?', streaming: false }
          : m
      ))
    } finally {
      setStreaming(false)
    }
  }

  const productName = labelData?.productName ?? 'this product'

  return (
    <section style={{ marginTop: '16px' }}>

      {/* ── Toggle button ── */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          style={{
            width: '100%', padding: '18px 24px', borderRadius: '16px', border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: 'linear-gradient(135deg, rgba(75,226,119,0.08), rgba(34,197,94,0.05))',
            border: '1px solid rgba(75,226,119,0.2)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(75,226,119,0.4)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(75,226,119,0.2)'}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              backgroundColor: 'rgba(75,226,119,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined"
                style={{ color: '#4be277', fontSize: '22px', fontVariationSettings: "'FILL' 1" }}>
                smart_toy
              </span>
            </div>
            <div style={{ textAlign: 'left' }}>
              <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '16px',
                color: '#dce4e2', margin: 0 }}>
                Ask AI about this product
              </p>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
                color: '#869585', margin: '2px 0 0' }}>
                Chat with Gemini — it knows everything about {productName}
              </p>
            </div>
          </div>
          <span className="material-symbols-outlined" style={{ color: '#4be277', fontSize: '20px' }}>
            arrow_forward
          </span>
        </button>
      )}

      {/* ── Chat panel ── */}
      {open && (
        <div style={{
          borderRadius: '20px', overflow: 'hidden',
          border: '1px solid rgba(75,226,119,0.2)',
          backgroundColor: '#111a14',
        }}>

          {/* Header */}
          <div style={{
            padding: '16px 20px', display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(61,68,61,0.3)',
            background: 'linear-gradient(135deg, rgba(75,226,119,0.08), transparent)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="material-symbols-outlined"
                style={{ color: '#4be277', fontSize: '22px', fontVariationSettings: "'FILL' 1" }}>
                smart_toy
              </span>
              <div>
                <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700,
                  fontSize: '15px', color: '#dce4e2', margin: 0 }}>
                  LabelWise AI
                </p>
                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '11px',
                  color: '#4be277', margin: 0 }}>
                  Knows about {productName}
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer',
                color: '#869585', display: 'flex', alignItems: 'center', padding: '4px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
            </button>
          </div>

          {/* Messages */}
          <div style={{
            height: '380px', overflowY: 'auto', padding: '20px',
            display: 'flex', flexDirection: 'column', gap: '16px',
          }}>

            {/* Welcome message */}
            {messages.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{
                  padding: '14px 16px', borderRadius: '12px 12px 12px 4px',
                  backgroundColor: '#192120', maxWidth: '85%',
                }}>
                  <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px',
                    color: '#bccbb9', margin: 0, lineHeight: 1.6 }}>
                    Hi! I've analysed <strong style={{ color: '#dce4e2' }}>{productName}</strong> and
                    I'm ready to answer any questions. What would you like to know?
                  </p>
                </div>

                {/* Suggested questions */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {SUGGESTED_QUESTIONS.map(q => (
                    <button key={q} onClick={() => sendMessage(q)}
                      style={{
                        padding: '7px 14px', borderRadius: '9999px', cursor: 'pointer',
                        fontFamily: 'Manrope, sans-serif', fontSize: '12px', fontWeight: 600,
                        backgroundColor: 'rgba(75,226,119,0.08)',
                        color: '#4be277',
                        border: '1px solid rgba(75,226,119,0.2)',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.backgroundColor = 'rgba(75,226,119,0.15)'
                        e.currentTarget.style.borderColor = 'rgba(75,226,119,0.4)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor = 'rgba(75,226,119,0.08)'
                        e.currentTarget.style.borderColor = 'rgba(75,226,119,0.2)'
                      }}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Message history */}
            {messages.map(msg => (
              <div key={msg.id} style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                {/* AI avatar */}
                {msg.role === 'assistant' && (
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
                    backgroundColor: 'rgba(75,226,119,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginRight: '8px', marginTop: '2px',
                  }}>
                    <span className="material-symbols-outlined"
                      style={{ fontSize: '16px', color: '#4be277', fontVariationSettings: "'FILL' 1" }}>
                      smart_toy
                    </span>
                  </div>
                )}

                <div style={{
                  maxWidth: '78%', padding: '10px 14px',
                  borderRadius: msg.role === 'user'
                    ? '12px 4px 12px 12px'
                    : '4px 12px 12px 12px',
                  backgroundColor: msg.role === 'user'
                    ? 'rgba(75,226,119,0.15)'
                    : '#192120',
                  border: msg.role === 'user'
                    ? '1px solid rgba(75,226,119,0.25)'
                    : '1px solid rgba(61,68,61,0.3)',
                }}>
                  {msg.role === 'user' ? (
                    <p style={{
                      fontFamily: 'Manrope, sans-serif', fontSize: '14px', lineHeight: 1.65,
                      color: '#dce4e2', margin: 0,
                    }}>
                      {msg.content}
                    </p>
                  ) : (
                    <div>
                      <MarkdownText content={msg.content} color="#bccbb9" />
                      {msg.streaming && (
                        <span style={{
                          display: 'inline-block', width: '7px', height: '14px',
                          backgroundColor: '#4be277', marginLeft: '3px',
                          verticalAlign: 'middle', animation: 'blink 1s step-end infinite',
                        }} />
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div style={{
            padding: '12px 16px', borderTop: '1px solid rgba(61,68,61,0.3)',
            display: 'flex', gap: '10px', alignItems: 'flex-end',
            backgroundColor: '#0d1514',
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage()
                }
              }}
              placeholder="Ask anything about this product…"
              rows={1}
              style={{
                flex: 1, padding: '10px 14px', borderRadius: '12px', resize: 'none',
                fontFamily: 'Manrope, sans-serif', fontSize: '14px', lineHeight: 1.5,
                backgroundColor: '#192120', border: '1px solid rgba(61,68,61,0.4)',
                color: '#dce4e2', outline: 'none', maxHeight: '100px', overflowY: 'auto',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(75,226,119,0.5)'}
              onBlur={e => e.target.style.borderColor = 'rgba(61,68,61,0.4)'}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || streaming}
              style={{
                width: '42px', height: '42px', borderRadius: '12px', border: 'none',
                cursor: input.trim() && !streaming ? 'pointer' : 'not-allowed',
                flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: input.trim() && !streaming
                  ? 'linear-gradient(135deg, #4be277, #22c55e)'
                  : '#232c2a',
                transition: 'all 0.15s ease',
              }}>
              {streaming
                ? <div style={{
                    width: '16px', height: '16px', borderRadius: '50%',
                    border: '2px solid rgba(75,226,119,0.3)', borderTopColor: '#4be277',
                    animation: 'spin 0.8s linear infinite',
                  }} />
                : <span className="material-symbols-outlined"
                    style={{ fontSize: '18px', color: input.trim() ? '#003915' : '#6b8070',
                      fontVariationSettings: "'FILL' 1" }}>
                    send
                  </span>
              }
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes spin  { to{transform:rotate(360deg)} }
      `}</style>
    </section>
  )
}