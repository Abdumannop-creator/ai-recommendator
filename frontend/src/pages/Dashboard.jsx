import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyticsAPI, recommendationsAPI, adminAPI } from '../api'
import useAuthStore from '../store/authStore'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import toast from 'react-hot-toast'

const card = {
  background:'#0c111d', border:'1px solid #1e293b', borderRadius:'16px', padding:'24px',
}

const COLORS = ['#818cf8','#34d399','#fb923c','#f472b6','#38bdf8','#a78bfa','#facc15','#4ade80']

const DIR = {
  up:     { icon:'↑', color:'#34d399', label:"O'sish" },
  down:   { icon:'↓', color:'#f87171', label:'Pasayish' },
  stable: { icon:'→', color:'#64748b', label:'Barqaror' },
}

const TTYPE = {
  video:{ label:'Video', bg:'rgba(239,68,68,0.12)', color:'#f87171', icon:'▶' },
  pdf:  { label:'PDF',   bg:'rgba(59,130,246,0.12)', color:'#60a5fa', icon:'📄' },
  test: { label:'Test',  bg:'rgba(168,85,247,0.12)', color:'#c084fc', icon:'✏️' },
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#0f172a', border:'1px solid #1e293b', borderRadius:'10px', padding:'12px', fontSize:'12px' }}>
      <p style={{ color:'#475569', marginBottom:'8px' }}>{label}</p>
      {payload.map((p,i)=>(
        <div key={i} style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'3px' }}>
          <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:p.color, display:'inline-block' }}/>
          <span style={{ color:'#94a3b8' }}>{p.name}:</span>
          <span style={{ color:'#f1f5f9', fontWeight:'600' }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div style={{ ...card, position:'relative', overflow:'hidden', cursor:'default' }}>
      <div style={{ position:'absolute', top:'-30px', right:'-30px', width:'100px', height:'100px',
        borderRadius:'50%', background:`radial-gradient(circle, ${accent}22 0%, transparent 70%)` }} />
      <div style={{ width:'40px', height:'40px', borderRadius:'10px', background:`${accent}18`,
        display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', marginBottom:'16px' }}>
        {icon}
      </div>
      <div style={{ fontSize:'30px', fontWeight:'800', color:'#f1f5f9', marginBottom:'4px', lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:'12px', color:'#475569', fontWeight:'500' }}>{label}</div>
      {sub && <div style={{ fontSize:'11px', color:'#334155', marginTop:'3px' }}>{sub}</div>}
    </div>
  )
}

function GPAWidget({ gpa, total }) {
  const pct = Math.min((gpa / 5) * 100, 100)
  const color = gpa>=4?'#34d399': gpa>=3?'#fb923c':'#f87171'
  const label = gpa>=4.5?"A'lo": gpa>=4?"Yaxshi": gpa>=3?"Qoniqarli":"Past"
  const r=52, circ=2*Math.PI*r
  return (
    <div style={{ ...card, display:'flex', alignItems:'center', gap:'24px' }}>
      <div style={{ position:'relative', width:'120px', height:'120px', flexShrink:0 }}>
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform:'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="#1e293b" strokeWidth="10"/>
          <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeLinecap="round" strokeDasharray={circ}
            strokeDashoffset={circ-(pct/100)*circ}
            style={{ filter:`drop-shadow(0 0 8px ${color}80)`, transition:'stroke-dashoffset 1s ease' }}/>
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <span style={{ fontSize:'24px', fontWeight:'800', color:'#f1f5f9' }}>{gpa.toFixed(1)}</span>
          <span style={{ fontSize:'10px', color:'#475569' }}>GPA</span>
        </div>
      </div>
      <div>
        <p style={{ fontSize:'12px', color:'#475569', marginBottom:'8px' }}>Umumiy o'rtacha ball</p>
        <div style={{ display:'inline-flex', alignItems:'center', gap:'6px', padding:'4px 12px',
          borderRadius:'20px', background:`${color}18`, border:`1px solid ${color}40`,
          fontSize:'12px', fontWeight:'600', color, marginBottom:'8px' }}>
          <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:color, display:'inline-block' }}/>
          {label}
        </div>
        <p style={{ fontSize:'11px', color:'#334155' }}>{total} ta fan bo'yicha hisoblandi</p>
      </div>
    </div>
  )
}

function TrendSection({ trend }) {
  if (!trend.length) return (
    <div style={{ ...card, display:'flex', alignItems:'center', justifyContent:'center', height:'200px' }}>
      <p style={{ color:'#334155', fontSize:'13px' }}>Trend ma'lumotlari yo'q — baholar kiritilgach paydo bo'ladi</p>
    </div>
  )
  const maxLen = Math.max(...trend.map(t=>t.grades.length))
  const data = Array.from({length:maxLen},(_,i)=>{
    const p={name:`${i+1}`}
    trend.forEach(c=>{ if(c.grades[i]!==undefined) p[c.course_name]=c.grades[i] })
    return p
  })
  return (
    <div style={card}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'20px' }}>
        <div>
          <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#f1f5f9' }}>Baholar trendi</h3>
          <p style={{ fontSize:'11px', color:'#475569', marginTop:'3px' }}>Fanlar bo'yicha natijalar dinamikasi</p>
        </div>
        <div style={{ display:'flex', gap:'6px' }}>
          {['1.0','5.0'].map(v=>(
            <span key={v} style={{ fontSize:'11px', color:'#475569', padding:'3px 10px',
              borderRadius:'6px', background:'#111827', border:'1px solid #1e293b' }}>{v}</span>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" vertical={false}/>
          <XAxis dataKey="name" tick={{ fill:'#334155', fontSize:11 }} axisLine={false} tickLine={false}/>
          <YAxis domain={[1,5]} tick={{ fill:'#334155', fontSize:11 }} axisLine={false} tickLine={false}/>
          <Tooltip content={<CustomTooltip/>}/>
          <Legend wrapperStyle={{ fontSize:'11px', color:'#475569', paddingTop:'12px' }}/>
          {trend.map((c,i)=>(
            <Line key={c.course_id} type="monotone" dataKey={c.course_name}
              stroke={COLORS[i%COLORS.length]} strokeWidth={2}
              dot={{ r:3, fill:COLORS[i%COLORS.length], strokeWidth:0 }}
              activeDot={{ r:5, strokeWidth:0 }}/>
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function CoursesPanel({ trend }) {
  return (
    <div style={card}>
      <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#f1f5f9', marginBottom:'4px' }}>Fanlar holati</h3>
      <p style={{ fontSize:'11px', color:'#475569', marginBottom:'20px' }}>Har bir fandagi o'rtacha baho va trend</p>
      {!trend.length ? (
        <p style={{ color:'#334155', fontSize:'13px', textAlign:'center', padding:'24px 0' }}>Ma'lumot yo'q</p>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
          {trend.map(c=>{
            const avg = c.grades.length ? c.grades.reduce((a,b)=>a+b,0)/c.grades.length : 0
            const d = DIR[c.direction] || DIR.stable
            const pct = (avg/5)*100
            return (
              <div key={c.course_id}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'6px' }}>
                  <span style={{ fontSize:'12px', color:'#94a3b8', fontWeight:'500',
                    maxWidth:'60%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {c.course_name}
                  </span>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                    <span style={{ fontSize:'14px', fontWeight:'700', color:'#f1f5f9' }}>{avg.toFixed(1)}</span>
                    <span style={{ fontSize:'11px', fontWeight:'600', color:d.color }}>{d.icon} {d.label}</span>
                  </div>
                </div>
                <div style={{ height:'4px', borderRadius:'99px', background:'#1e293b', overflow:'hidden' }}>
                  <div style={{ height:'100%', borderRadius:'99px', width:`${pct}%`,
                    background: avg>=4?'#34d399': avg>=3?'#fb923c':'#f87171',
                    transition:'width 0.8s ease' }}/>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function RecModal({ rec, onClose }) {
  const navigate = useNavigate()
  const t = TTYPE[rec.material_type] || TTYPE.pdf
  const score = Math.round(rec.score * 100)
  const diff = rec.difficulty === 'easy' ? { label:'Oson', color:'#34d399' }
             : rec.difficulty === 'hard' ? { label:'Qiyin', color:'#f87171' }
             : { label:"O'rta", color:'#fb923c' }
  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)',
      display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:'20px' }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:'#0c111d', border:'1px solid #1e293b',
        borderRadius:'20px', padding:'28px', width:'100%', maxWidth:'480px', position:'relative' }}>
        <button onClick={onClose} style={{ position:'absolute', top:'16px', right:'16px',
          background:'#111827', border:'1px solid #1e293b', borderRadius:'8px', color:'#475569',
          width:'32px', height:'32px', cursor:'pointer', fontSize:'16px', display:'flex',
          alignItems:'center', justifyContent:'center' }}>×</button>

        <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'20px' }}>
          <div style={{ width:'48px', height:'48px', borderRadius:'12px', background:t.bg,
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px' }}>
            {t.icon}
          </div>
          <div>
            <p style={{ fontSize:'16px', fontWeight:'700', color:'#f1f5f9' }}>{t.label} material</p>
            <p style={{ fontSize:'12px', color:'#475569' }}>{rec.course_name}</p>
          </div>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'14px', marginBottom:'24px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
            padding:'12px 16px', background:'#111827', borderRadius:'10px', border:'1px solid #1e293b' }}>
            <span style={{ fontSize:'12px', color:'#475569' }}>Mos kelish darajasi</span>
            <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
              <div style={{ width:'80px', height:'4px', borderRadius:'99px', background:'#1e293b', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${score}%`, background:'linear-gradient(90deg, #6366f1, #a855f7)', borderRadius:'99px' }}/>
              </div>
              <span style={{ fontSize:'13px', fontWeight:'700', color:'#818cf8' }}>{score}%</span>
            </div>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
            padding:'12px 16px', background:'#111827', borderRadius:'10px', border:'1px solid #1e293b' }}>
            <span style={{ fontSize:'12px', color:'#475569' }}>Qiyinlik darajasi</span>
            <span style={{ fontSize:'13px', fontWeight:'600', color:diff.color }}>{diff.label}</span>
          </div>
          <div style={{ padding:'12px 16px', background:'#111827', borderRadius:'10px', border:'1px solid #1e293b' }}>
            <p style={{ fontSize:'12px', color:'#475569', marginBottom:'8px' }}>Mavzular</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
              {(rec.tags||[]).map(tag=>(
                <span key={tag} style={{ fontSize:'11px', padding:'3px 10px', borderRadius:'6px',
                  background:'rgba(99,102,241,0.1)', color:'#818cf8', border:'1px solid rgba(99,102,241,0.2)' }}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display:'flex', gap:'10px' }}>
          <button onClick={onClose} style={{ flex:1, padding:'10px', borderRadius:'10px',
            background:'#111827', border:'1px solid #1e293b', color:'#475569', fontSize:'13px',
            cursor:'pointer', fontWeight:'600' }}>Yopish</button>
          <button onClick={() => { onClose(); navigate(`/material/${rec.material_id}`) }}
            style={{ flex:2, padding:'10px', borderRadius:'10px',
            background:'linear-gradient(135deg, #6366f1, #a855f7)', border:'none',
            color:'#fff', fontSize:'13px', fontWeight:'700', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}>
            Materialga o'tish →
          </button>
        </div>
      </div>
    </div>
  )
}

function RecCard({ rec, onClick }) {
  const t = TTYPE[rec.material_type] || TTYPE.pdf
  const score = Math.round(rec.score*100)
  return (
    <div onClick={onClick} style={{ background:'#111827', border:'1px solid #1e293b', borderRadius:'12px', padding:'14px',
      display:'flex', flexDirection:'column', gap:'10px', cursor:'pointer', transition:'border-color 0.2s' }}
      onMouseEnter={e=>e.currentTarget.style.borderColor='#6366f1'}
      onMouseLeave={e=>e.currentTarget.style.borderColor='#1e293b'}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'6px', padding:'4px 10px',
          borderRadius:'8px', background:t.bg, fontSize:'11px', fontWeight:'600', color:t.color }}>
          <span>{t.icon}</span> {t.label}
        </div>
        <span style={{ fontSize:'11px', color:'#475569' }}>
          {rec.difficulty === 'easy' ? '🟢 Oson' : rec.difficulty === 'hard' ? '🔴 Qiyin' : '🟡 O\'rta'}
        </span>
      </div>
      <div>
        <p style={{ fontSize:'11px', color:'#475569', marginBottom:'5px' }}>
          Fan: <span style={{ color:'#94a3b8', fontWeight:'600' }}>{rec.course_name}</span>
        </p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'4px' }}>
          {(rec.tags||[]).slice(0,3).map(tag=>(
            <span key={tag} style={{ fontSize:'10px', padding:'2px 8px', borderRadius:'6px',
              background:'rgba(99,102,241,0.1)', color:'#818cf8', border:'1px solid rgba(99,102,241,0.2)' }}>
              #{tag}
            </span>
          ))}
        </div>
      </div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', paddingTop:'8px', borderTop:'1px solid #1e293b' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <div style={{ width:'60px', height:'3px', borderRadius:'99px', background:'#1e293b', overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${score}%`, background:'linear-gradient(90deg, #6366f1, #a855f7)', borderRadius:'99px' }}/>
          </div>
          <span style={{ fontSize:'10px', color:'#334155' }}>{score}%</span>
        </div>
        <span style={{ fontSize:'11px', color:'#818cf8', fontWeight:'600' }}>Batafsil →</span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuthStore()
  const [gpa, setGpa] = useState(null)
  const [trend, setTrend] = useState([])
  const [recs, setRecs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRec, setSelectedRec] = useState(null)

  const [adminStats, setAdminStats] = useState(null)

  useEffect(() => {
    if (!user) return
    if (user.role === 'admin') {
      adminAPI.getStats()
        .then(r => setAdminStats(r.data))
        .catch(() => toast.error("Statistikani yuklashda xatolik"))
        .finally(() => setLoading(false))
    } else {
      Promise.all([
        analyticsAPI.getGPA(user.id),
        analyticsAPI.getTrend(user.id),
        recommendationsAPI.get(user.id),
      ]).then(([g,t,r]) => {
        setGpa(g.data); setTrend(t.data); setRecs(r.data)
      }).catch(() => toast.error("Ma'lumotlarni yuklashda xatolik"))
        .finally(() => setLoading(false))
    }
  }, [user])

  if (loading) return <LoadingSpinner />

  if (user?.role === 'admin') return (
    <div style={{ padding:'28px', maxWidth:'1400px' }}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'28px' }}>
        <div>
          <h1 style={{ fontSize:'24px', fontWeight:'800', color:'#f1f5f9', marginBottom:'4px' }}>
            Salom, {user?.first_name}! 👋
          </h1>
          <p style={{ fontSize:'13px', color:'#475569' }}>Tizim statistikasi va umumiy holat</p>
        </div>
        <div style={{ textAlign:'right', padding:'10px 16px', background:'#0c111d',
          border:'1px solid #1e293b', borderRadius:'10px' }}>
          <p style={{ fontSize:'11px', color:'#334155' }}>
            {new Date().toLocaleDateString('uz-UZ',{weekday:'long', day:'numeric', month:'long', year:'numeric'})}
          </p>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'24px' }}>
        <StatCard icon="👨‍🎓" label="Talabalar" value={adminStats?.total_students ?? '—'} sub="tizimda ro'yxatdan o'tgan" accent="#34d399"/>
        <StatCard icon="📚" label="Fanlar" value={adminStats?.total_courses ?? '—'} sub="ta fan mavjud" accent="#818cf8"/>
        <StatCard icon="📊" label="Baholar" value={adminStats?.total_grades ?? '—'} sub="ta baho kiritilgan" accent="#fb923c"/>
        <StatCard icon="🎯" label="O'rtacha GPA" value={adminStats?.avg_gpa ?? '—'} sub="tizim bo'yicha o'rtacha" accent="#38bdf8"/>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
        <div style={{ ...card, padding:'24px' }}>
          <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#f1f5f9', marginBottom:'4px' }}>Materiallar</h3>
          <p style={{ fontSize:'11px', color:'#475569', marginBottom:'20px' }}>Tizimda mavjud o'quv materiallari</p>
          <div style={{ fontSize:'48px', fontWeight:'800', color:'#818cf8' }}>{adminStats?.total_materials ?? 0}</div>
          <p style={{ fontSize:'12px', color:'#475569', marginTop:'8px' }}>ta material yuklangan</p>
        </div>

        <div style={{ ...card, padding:'24px' }}>
          <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#f1f5f9', marginBottom:'4px' }}>Top 5 talaba</h3>
          <p style={{ fontSize:'11px', color:'#475569', marginBottom:'16px' }}>Eng yuqori o'rtacha bahoga ega</p>
          {(adminStats?.top_students || []).map((s,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
              padding:'8px 0', borderBottom:'1px solid #1e293b' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                <span style={{ fontSize:'12px', color:'#334155', width:'18px' }}>#{i+1}</span>
                <div>
                  <p style={{ fontSize:'12px', color:'#e2e8f0', fontWeight:'600' }}>{s.name}</p>
                  <p style={{ fontSize:'10px', color:'#334155' }}>{s.email}</p>
                </div>
              </div>
              <span style={{ fontSize:'14px', fontWeight:'800',
                color: s.avg>=4?'#34d399': s.avg>=3?'#fb923c':'#f87171' }}>
                {s.avg}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const downCount = trend.filter(t=>t.direction==='down').length
  const upCount = trend.filter(t=>t.direction==='up').length

  return (
    <div style={{ padding:'28px', maxWidth:'1400px' }}>
      {selectedRec && <RecModal rec={selectedRec} onClose={() => setSelectedRec(null)} />}
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'28px' }}>
        <div>
          <h1 style={{ fontSize:'24px', fontWeight:'800', color:'#f1f5f9', marginBottom:'4px' }}>
            Salom, {user?.first_name}! 👋
          </h1>
          <p style={{ fontSize:'13px', color:'#475569' }}>
            Bugungi o'quv natijalari va AI tavsiyalar
          </p>
        </div>
        <div style={{ textAlign:'right', padding:'10px 16px', background:'#0c111d',
          border:'1px solid #1e293b', borderRadius:'10px' }}>
          <p style={{ fontSize:'11px', color:'#334155' }}>
            {new Date().toLocaleDateString('uz-UZ',{weekday:'long', day:'numeric', month:'long', year:'numeric'})}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'20px' }}>
        {gpa
          ? <GPAWidget gpa={gpa.gpa} total={gpa.total_courses}/>
          : <div style={card}><p style={{color:'#334155'}}>GPA yuklanmoqda...</p></div>
        }
        <StatCard icon="🤖" label="AI Tavsiyalar" value={recs.length} sub="ta material tavsiya etildi" accent="#818cf8"/>
        <StatCard icon="📈" label="O'sish trendida" value={upCount} sub="ta fan yaxshilanmoqda" accent="#34d399"/>
        <StatCard icon="⚠️" label="Diqqat talab" value={downCount} sub="ta fanga e'tibor bering" accent="#f87171"/>
      </div>

      {/* Trend chart */}
      <div style={{ marginBottom:'20px' }}>
        <TrendSection trend={trend}/>
      </div>

      {/* Bottom grid */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 3fr', gap:'16px' }}>
        <CoursesPanel trend={trend}/>

        {/* AI Recommendations */}
        <div style={card}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px' }}>
            <div>
              <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#f1f5f9' }}>AI Tavsiyalar</h3>
              <p style={{ fontSize:'11px', color:'#475569', marginTop:'3px' }}>Sizning kuchsiz fanlaringiz uchun</p>
            </div>
            <span style={{ fontSize:'11px', fontWeight:'600', color:'#818cf8', padding:'3px 10px',
              borderRadius:'20px', background:'rgba(99,102,241,0.1)', border:'1px solid rgba(99,102,241,0.2)' }}>
              {recs.length} ta
            </span>
          </div>

          {!recs.length ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
              height:'200px', gap:'12px' }}>
              <div style={{ width:'56px', height:'56px', borderRadius:'16px', background:'#111827',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'24px' }}>🤖</div>
              <p style={{ color:'#334155', fontSize:'13px', textAlign:'center', lineHeight:'1.6' }}>
                AI tahlil uchun baholar kerak.<br/>
                <span style={{ color:'#1e293b', fontSize:'11px' }}>Admin baho kiritgach tavsiyalar paydo bo'ladi.</span>
              </p>
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:'10px',
              maxHeight:'380px', overflowY:'auto', paddingRight:'4px' }}>
              {recs.map((r,i) => <RecCard key={i} rec={r} onClick={() => setSelectedRec(r)}/>)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
