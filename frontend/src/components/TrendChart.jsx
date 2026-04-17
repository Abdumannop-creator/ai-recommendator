import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const COLORS = ['#6366f1','#a855f7','#10b981','#f59e0b','#ef4444','#06b6d4','#ec4899','#84cc16']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#1a1a27] border border-white/10 rounded-xl p-3 shadow-2xl">
      <p className="text-slate-400 text-xs mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-300 text-xs">{p.name}:</span>
          <span className="text-white text-xs font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function TrendChart({ trendData }) {
  if (!trendData?.length) return (
    <div className="glass rounded-2xl p-6 flex items-center justify-center h-48">
      <p className="text-slate-500 text-sm">Trend ma'lumotlari yo'q</p>
    </div>
  )

  const maxLen = Math.max(...trendData.map(t => t.grades.length))
  const chartData = Array.from({ length: maxLen }, (_, i) => {
    const point = { name: `${i + 1}-baho` }
    trendData.forEach(course => {
      if (course.grades[i] !== undefined) point[course.course_name] = course.grades[i]
    })
    return point
  })

  return (
    <div className="glass rounded-2xl p-6 card-hover">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-white font-semibold">Baholar Trendi</h3>
          <p className="text-slate-500 text-xs mt-0.5">Fanlar bo'yicha dinamika</p>
        </div>
        <div className="flex gap-1">
          {['1.0','5.0'].map(v => (
            <span key={v} className="text-xs text-slate-600 px-2 py-1 rounded-lg bg-white/4">{v}</span>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={[1, 5]} tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '16px', fontSize: '11px', color: '#64748b' }} />
          {trendData.map((course, i) => (
            <Line
              key={course.course_id}
              type="monotone"
              dataKey={course.course_name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3, fill: COLORS[i % COLORS.length], strokeWidth: 0 }}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
