export default function RedFlags({ redFlags }) {
  if (!redFlags?.length) return null

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: '#ffb4ab', boxShadow: '0 0 10px #ffb4ab' }} />
        <h2 className="text-xl font-bold uppercase tracking-widest"
          style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>
          Red Flags
        </h2>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: 'rgba(224,82,82,0.15)', color: '#e05252', fontFamily: 'Manrope, sans-serif' }}>
          {redFlags.length}
        </span>
      </div>

      <div className="grid gap-4">
        {redFlags.map((flag, i) => (
          <div key={i}
            className="p-5 rounded-xl border transition-all duration-200"
            style={{ backgroundColor: '#151d1c', borderColor: 'rgba(255,180,171,0.2)' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,180,171,0.4)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,180,171,0.2)'}>
            <div className="flex justify-between items-start gap-4">
              <h3 className="font-bold text-lg"
                style={{ color: '#dce4e2', fontFamily: 'Epilogue, sans-serif' }}>
                {flag}
              </h3>
              <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border shrink-0"
                style={{
                  backgroundColor: 'rgba(224,82,82,0.1)',
                  color: '#e05252',
                  borderColor: 'rgba(224,82,82,0.2)',
                  fontFamily: 'Manrope, sans-serif',
                }}>
                Red Flag
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}