const DIR = {
  up:     { icon: '↑', label: "O'sish",    bar: 'bg-emerald-500', text: 'text-emerald-400' },
  down:   { icon: '↓', label: 'Pasayish',  bar: 'bg-red-500',     text: 'text-red-400' },
  stable: { icon: '→', label: 'Barqaror',  bar: 'bg-slate-500',   text: 'text-slate-400' },
}

export default function CoursesList({ trendData }) {
  if (!trendData?.length) return (
    <div className="glass rounded-2xl p-6 flex items-center justify-center h-48">
      <p className="text-slate-500 text-sm">Fan ma'lumotlari yo'q</p>
    </div>
  )

  return (
    <div className="glass rounded-2xl p-6 card-hover">
      <div className="mb-5">
        <h3 className="text-white font-semibold">Fanlar holati</h3>
        <p className="text-slate-500 text-xs mt-0.5">Har bir fan bo'yicha o'rtacha baho</p>
      </div>

      <div className="space-y-3">
        {trendData.map((course) => {
          const avg = course.grades.length
            ? course.grades.reduce((a, b) => a + b, 0) / course.grades.length
            : 0
          const pct = (avg / 5) * 100
          const dir = DIR[course.direction] || DIR.stable

          return (
            <div key={course.course_id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-slate-300 text-sm font-medium truncate max-w-[60%]">{course.course_name}</p>
                <div className="flex items-center gap-2">
                  <span className="text-white text-sm font-bold">{avg.toFixed(1)}</span>
                  <span className={`text-xs font-medium ${dir.text}`}>{dir.icon} {dir.label}</span>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                <div
                  className={`h-full rounded-full ${dir.bar} transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
