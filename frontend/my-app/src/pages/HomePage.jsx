import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <main className="pt-24">

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col justify-center items-center px-6 text-center overflow-hidden">

        {/* Faint dot grid background */}
        <div className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#3d4a3d 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }} />

        {/* Ambient glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{ background: 'rgba(75,226,119,0.05)', filter: 'blur(120px)' }} />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">

          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-4"
            style={{ backgroundColor: '#192120', borderColor: 'rgba(61,68,61,0.3)' }}>
            <span className="flex h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: '#4be277' }} />
            <span className="text-xs uppercase tracking-widest" style={{ fontFamily: 'Manrope, sans-serif', color: '#4be277' }}>
              Powered by Gemini 2.5 Flash
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tighter"
            style={{ fontFamily: 'Syne, sans-serif', color: '#e8f0ea' }}>
            Know exactly what <br />
            <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(135deg, #4be277 0%, #22c55e 100%)' }}>
              you're eating.
            </span>
          </h1>

          {/* Subheading */}
          <p className="max-w-2xl mx-auto text-lg md:text-xl leading-relaxed opacity-80"
            style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
            Upload any food label and get an instant AI-powered health score,
            ingredient breakdown, and plain-English safety analysis.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => navigate('/scan')}
              className="flex items-center gap-3 px-10 py-4 rounded-full font-bold text-lg transition-transform duration-200 hover:scale-95"
              style={{
                background: 'linear-gradient(135deg, #4be277 0%, #22c55e 100%)',
                color: '#003915',
                fontFamily: 'Manrope, sans-serif',
              }}>
              <span className="material-symbols-outlined">photo_camera</span>
              Scan a label
            </button>

            <button
              onClick={() => navigate('/scan?tab=barcode')}
              className="px-10 py-4 rounded-full font-bold text-lg transition-colors duration-200"
              style={{
                border: '2px solid rgba(75,226,119,0.4)',
                color: '#4be277',
                fontFamily: 'Manrope, sans-serif',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(75,226,119,0.05)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
              Try with barcode
            </button>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-3xl font-bold uppercase tracking-widest"
            style={{ fontFamily: 'Syne, sans-serif', color: '#869585' }}>
            The Process
          </h2>
          <div className="h-1 w-20 mx-auto mt-4 rounded-full"
            style={{ background: 'linear-gradient(135deg, #4be277, #22c55e)' }} />
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {[
            { num: '1', icon: 'upload_file',  title: 'Upload Label',   desc: 'Upload or photograph your food label. Our AI handles lighting and blur automatically.' },
            { num: '2', icon: 'neurology',    title: 'AI Analysis',    desc: 'AI reads and analyzes every ingredient, cross-referencing global health databases.' },
            { num: '3', icon: 'verified',     title: 'Health Score',   desc: 'Get your health score and full breakdown in seconds. Transparent and data-backed.' },
          ].map(step => (
            <div key={step.num} className="group space-y-6">
              <div className="flex items-start justify-between">
                <span className="flex items-center justify-center w-12 h-12 rounded-full font-bold text-xl"
                  style={{
                    fontFamily: 'Syne, sans-serif',
                    backgroundColor: '#6bff8f',
                    color: '#002109',
                  }}>
                  {step.num}
                </span>
                <span className="material-symbols-outlined text-4xl transition-colors duration-200"
                  style={{ color: '#3d4a3d' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#4be277'}
                  onMouseLeave={e => e.currentTarget.style.color = '#3d4a3d'}>
                  {step.icon}
                </span>
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-bold" style={{ fontFamily: 'Epilogue, sans-serif' }}>
                  {step.title}
                </h3>
                <p style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Bento Grid ── */}
      <section className="py-32 px-6" style={{ backgroundColor: '#151d1c' }}>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Feature 1 — wide */}
          <div className="lg:col-span-2 p-10 rounded-2xl relative overflow-hidden group border"
            style={{ backgroundColor: '#192120', borderColor: 'rgba(61,68,61,0.1)' }}>
            <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl"
              style={{ background: 'linear-gradient(135deg, #4be277, #22c55e)' }} />
            <div className="relative z-10 flex flex-col h-full justify-between gap-12">
              <div className="space-y-4">
                <span className="text-xs uppercase tracking-widest font-bold"
                  style={{ fontFamily: 'Manrope, sans-serif', color: '#4be277' }}>
                  Core Technology
                </span>
                <h3 className="text-4xl font-bold leading-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
                  AI-Powered OCR
                </h3>
                <p className="text-lg max-w-md" style={{ color: '#bccbb9', fontFamily: 'Manrope, sans-serif' }}>
                  Gemini Vision reads any label photo — even messy ones with complex packaging or poor lighting.
                </p>
              </div>
              <button
                onClick={() => navigate('/scan')}
                className="flex items-center gap-2 font-bold transition-opacity hover:opacity-70"
                style={{ color: '#4be277', fontFamily: 'Manrope, sans-serif' }}>
                Try it now
                <span className="material-symbols-outlined">arrow_right_alt</span>
              </button>
            </div>
            <div className="absolute -right-10 -bottom-10 opacity-10 group-hover:opacity-20 transition-opacity duration-300">
              <span className="material-symbols-outlined text-[200px]"
                style={{ fontVariationSettings: "'FILL' 1", color: '#4be277' }}>scan</span>
            </div>
          </div>

          {/* Feature 2 */}
          <FeatureCard
            icon="report" iconBg="rgba(147,0,10,0.2)" iconColor="#ffb4ab"
            title="Ingredient Safety Check"
            desc="Instant flags for harmful additives, artificial dyes, and dangerous E-numbers hidden in fine print."
          />

          {/* Feature 3 */}
          <FeatureCard
            icon="tune" iconBg="rgba(23,84,40,0.2)" iconColor="#96d59d"
            title="Personalized Scoring"
            desc="Adapts to your health profile — diabetic, vegan, hypertensive, celiac and more."
          />

          {/* Feature 4 — wide */}
          <div className="lg:col-span-2 p-8 rounded-2xl border flex items-center justify-between"
            style={{ backgroundColor: '#192120', borderColor: 'rgba(61,68,61,0.1)' }}>
            <div className="max-w-md">
              <h3 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Epilogue, sans-serif' }}>
                Real Nutrition Insights
              </h3>
              <p style={{ color: '#bccbb9', fontFamily: 'Manrope, sans-serif' }}>
                We go beyond simple calories. We analyze nutrient density and processing levels (NOVA 1-4)
                for a holistic view of your food.
              </p>
            </div>
            {/* Animated ring */}
            <div className="hidden md:block flex-shrink-0">
              <div className="w-32 h-32 rounded-full border-8"
                style={{
                  borderColor: '#2e3635',
                  borderTopColor: '#4be277',
                  animation: 'spin 6s linear infinite',
                }} />
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto rounded-2xl p-12 md:p-20 text-center relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #4be277 0%, #22c55e 100%)',
            boxShadow: '0 48px 80px rgba(75,226,119,0.15)',
          }}>
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#003915 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }} />
          <div className="relative z-10 space-y-8">
            <h2 className="text-4xl md:text-6xl font-extrabold leading-tight"
              style={{ fontFamily: 'Syne, sans-serif', color: '#003915' }}>
              Ready to eat smarter?
            </h2>
            <p className="text-lg font-medium max-w-xl mx-auto"
              style={{ color: '#004b1e', fontFamily: 'Manrope, sans-serif' }}>
              Upload your first label — it's completely free, no account needed.
            </p>
            <button
              onClick={() => navigate('/scan')}
              className="px-12 py-5 rounded-full font-bold text-xl transition-transform duration-200 hover:scale-105"
              style={{
                backgroundColor: '#003915',
                color: '#4be277',
                fontFamily: 'Manrope, sans-serif',
              }}>
              Start Your First Scan
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-12 px-6 mt-auto border-t"
        style={{ backgroundColor: '#0d1514', borderColor: 'rgba(46,54,53,0.15)' }}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-xl font-bold" style={{ fontFamily: 'Syne, sans-serif', color: '#22c55e' }}>
            LabelWise
          </div>
          <div className="flex gap-8">
            {['Privacy Policy', 'Terms of Service', 'Contact'].map(link => (
              <a key={link} href="#"
                className="text-xs uppercase tracking-widest transition-colors duration-200"
                style={{ fontFamily: 'Manrope, sans-serif', color: '#6b7280' }}
                onMouseEnter={e => e.currentTarget.style.color = '#4be277'}
                onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>
                {link}
              </a>
            ))}
          </div>
          <p className="text-sm opacity-80" style={{ color: '#6b7280', fontFamily: 'Manrope, sans-serif' }}>
            © 2025 LabelWise. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Spin keyframe */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </main>
  )
}

function FeatureCard({ icon, iconBg, iconColor, title, desc }) {
  return (
    <div className="p-8 rounded-2xl border transition-all duration-200 group"
      style={{ backgroundColor: '#192120', borderColor: 'rgba(61,68,61,0.1)' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(75,226,119,0.2)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(61,68,61,0.1)'}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
        style={{ backgroundColor: iconBg }}>
        <span className="material-symbols-outlined" style={{ color: iconColor }}>{icon}</span>
      </div>
      <h3 className="text-xl font-bold mb-3" style={{ fontFamily: 'Epilogue, sans-serif' }}>
        {title}
      </h3>
      <p style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
        {desc}
      </p>
    </div>
  )
}