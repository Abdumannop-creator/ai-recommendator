const TYPE_CONFIG = {
  video: { icon: '▶', label: 'Video', bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/20' },
  pdf:   { icon: '📄', label: 'PDF',   bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/20' },
  test:  { icon: '✏️', label: 'Test',  bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/20' },
}

const DIFF_CONFIG = {
  easy:   { label: 'Oson',    color: 'text-emerald-400', dot: 'bg-emerald-400' },
  medium: { label: "O'rta",   color: 'text-amber-400',   dot: 'bg-amber-400' },
  hard:   { label: 'Qiyin',   color: 'text-red-400',     dot: 'bg-red-400' },
}

export default function RecommendCard({ rec }) {
  const type = TYPE_CONFIG[rec.material_type] || TYPE_CONFIG.pdf
  const diff = DIFF_CONFIG[rec.difficulty] || DIFF_CONFIG.medium
  const score = Math.round(rec.score * 100)

  return (
    <div className="glass rounded-xl p-4 card-hover group flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border ${type.bg} ${type.border}`}>
          <span className="text-sm">{type.icon}</span>
          <span className={`text-xs font-semibold ${type.text}`}>{type.label}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${diff.dot}`} />
          <span className={`text-xs ${diff.color}`}>{diff.label}</span>
        </div>
      </div>

      <div>
        <p className="text-slate-400 text-xs mb-1">
          Fan: <span className="text-slate-200 font-medium">{rec.course_name}</span>
        </p>
        <div className="flex flex-wrap gap-1 mt-2">
          {(rec.tags || []).slice(0, 3).map(tag => (
            <span key={tag} className="text-xs bg-white/5 text-slate-400 px-2 py-0.5 rounded-md border border-white/8">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-white/6">
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-16 rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full rounded-full bg-linear-to-r from-indigo-500 to-purple-500"
              style={{ width: `${score}%` }}
            />
          </div>
          <span className="text-xs text-slate-500">{score}% mos</span>
        </div>
        <a
          href={rec.url} target="_blank" rel="noreferrer"
          className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition flex items-center gap-1"
        >
          Ochish
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  )
}
