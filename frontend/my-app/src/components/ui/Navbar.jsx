import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

const NAV_LINKS = [
  { to: '/',        label: 'Home'    },
  { to: '/scan',    label: 'Scan'    },
  { to: '/results', label: 'Results' },
]

export default function Navbar() {
  const navigate        = useNavigate()
  const { pathname }    = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const isActive = (to) => {
    if (to === '/') return pathname === '/'
    return pathname.startsWith(to)
  }

  return (
    <header
      className="fixed top-0 left-0 w-full z-50"
      style={{
        backgroundColor: 'rgba(13,21,20,0.75)',
        backdropFilter:  'blur(24px)',
        borderBottom:    '1px solid rgba(46,54,53,0.15)',
        boxShadow:       '0 24px 48px rgba(75,226,119,0.05)',
      }}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* ── Logo ── */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-bold flex-shrink-0"
          style={{ fontFamily: 'Syne, sans-serif', color: '#22c55e' }}>
          <span
            className="material-symbols-outlined text-3xl"
            style={{ fontVariationSettings: "'FILL' 1", color: '#4be277' }}>
            biotech
          </span>
          LabelWise
        </Link>

        {/* ── Desktop nav links ── */}
        <nav className="hidden md:flex items-center gap-2">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-widest transition-all duration-200"
              style={{
                fontFamily:      'Manrope, sans-serif',
                color:           isActive(to) ? '#4be277' : '#9ca3af',
                backgroundColor: isActive(to) ? 'rgba(75,226,119,0.1)' : 'transparent',
                borderBottom:    isActive(to) ? '2px solid #4be277' : '2px solid transparent',
              }}
              onMouseEnter={e => {
                if (!isActive(to)) e.currentTarget.style.backgroundColor = '#192120'
              }}
              onMouseLeave={e => {
                if (!isActive(to)) e.currentTarget.style.backgroundColor = 'transparent'
              }}>
              {label}
            </Link>
          ))}
        </nav>

        {/* ── Right side: CTA + mobile menu button ── */}
        <div className="flex items-center gap-3">
          {/* CTA — hidden on very small screens */}
          <button
            onClick={() => navigate('/scan')}
            className="hidden sm:flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm uppercase tracking-wide transition-transform duration-200 hover:scale-95"
            style={{
              fontFamily: 'Manrope, sans-serif',
              background: 'linear-gradient(135deg, #4be277 0%, #22c55e 100%)',
              color:      '#003915',
            }}>
            <span className="material-symbols-outlined text-base"
              style={{ fontVariationSettings: "'FILL' 1" }}>
              qr_code_scanner
            </span>
            Scan a label
          </button>

          {/* Mobile hamburger */}
          <button
            className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-xl transition-colors duration-200"
            style={{ backgroundColor: menuOpen ? '#192120' : 'transparent' }}
            onClick={() => setMenuOpen(v => !v)}
            aria-label="Toggle menu">
            {[0, 1, 2].map(i => (
              <span
                key={i}
                className="block h-0.5 rounded-full transition-all duration-200"
                style={{
                  backgroundColor: '#4be277',
                  width: i === 1 && menuOpen ? '12px' : '20px',
                  transform:
                    menuOpen && i === 0 ? 'translateY(8px) rotate(45deg)'  :
                    menuOpen && i === 2 ? 'translateY(-8px) rotate(-45deg)' :
                    menuOpen && i === 1 ? 'scaleX(0)' : 'none',
                }} />
            ))}
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown menu ── */}
      {menuOpen && (
        <div
          className="md:hidden px-6 pb-6 flex flex-col gap-2 border-t"
          style={{
            backgroundColor: 'rgba(13,21,20,0.95)',
            borderColor:     'rgba(46,54,53,0.15)',
          }}>
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-colors duration-150"
              style={{
                fontFamily:      'Manrope, sans-serif',
                color:           isActive(to) ? '#4be277' : '#9ca3af',
                backgroundColor: isActive(to) ? 'rgba(75,226,119,0.08)' : 'transparent',
              }}>
              {label}
            </Link>
          ))}

          {/* Mobile CTA */}
          <button
            onClick={() => { navigate('/scan'); setMenuOpen(false) }}
            className="mt-2 w-full py-3 rounded-full font-bold text-sm uppercase tracking-wide"
            style={{
              fontFamily: 'Manrope, sans-serif',
              background: 'linear-gradient(135deg, #4be277 0%, #22c55e 100%)',
              color:      '#003915',
            }}>
            Scan a label
          </button>
        </div>
      )}
    </header>
  )
}