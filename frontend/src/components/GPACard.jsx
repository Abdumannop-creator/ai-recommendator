export default function GPACard({ gpa, totalCourses }) {
  const getConfig = () => {
    if (gpa >= 4.5) return { label: "A'lo", from: 'from-emerald-500', to: 'to-teal-500', glow: 'shadow-emerald-500/25', pct: 100 }
    if (gpa >= 4.0) return { label: 'Yaxshi', from: 'from-blue-500', to: 'to-indigo-500', glow: 'shadow-blue-500/25', pct: 80 }
    if (gpa >= 3.0) return { label: 'Qoniqarli', from: 'from-amber-500', to: 'to-orange-500', glow: 'shadow-amber-500/25', pct: 60 }
    return { label: 'Past', from: 'from-red-500', to: 'to-rose-500', glow: 'shadow-red-500/25', pct: 35 }
  }
  const { label, from, to, glow, pct } = getConfig()
  const radius = 52
  const circ = 2 * Math.PI * radius
  const offset = circ - (pct / 100) * circ

  return (
    <div className={`glass rounded-2xl p-6 card-hover relative overflow-hidden`}>
      <div className={`absolute inset-0 bg-linear-to-br ${from} ${to} opacity-5`} />
      <div className="relative flex items-center gap-6">
        <div className="relative w-32 h-32 shrink-0">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <circle
              cx="60" cy="60" r={radius} fill="none"
              stroke="url(#gpaGrad)" strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
            <defs>
              <linearGradient id="gpaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" className={`text-emerald-400`} stopColor="currentColor" />
                <stop offset="100%" className={`text-indigo-400`} stopColor="currentColor" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-white">{gpa.toFixed(1)}</span>
            <span className="text-xs text-slate-400">GPA</span>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-slate-400 text-sm">Umumiy GPA</p>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-linear-to-r ${from} ${to} bg-opacity-20 shadow-lg ${glow}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span className="text-white text-xs font-semibold">{label}</span>
          </div>
          <p className="text-slate-500 text-xs">{totalCourses} ta fan bo'yicha</p>
        </div>
      </div>
    </div>
  )
}
