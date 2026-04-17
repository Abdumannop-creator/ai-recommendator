import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../api'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

const S = {
  page: {
    minHeight: '100vh', display: 'flex', background: '#080b14', position: 'relative', overflow: 'hidden',
  },
  orb1: {
    position: 'absolute', width: '600px', height: '600px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
    top: '-200px', left: '-100px', pointerEvents: 'none',
  },
  orb2: {
    position: 'absolute', width: '500px', height: '500px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)',
    bottom: '-150px', right: '200px', pointerEvents: 'none',
  },
  left: {
    flex: 1, padding: '48px', display: 'flex', flexDirection: 'column',
    justifyContent: 'space-between', position: 'relative', zIndex: 1,
  },
  right: {
    width: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '48px', position: 'relative', zIndex: 1,
    borderLeft: '1px solid rgba(255,255,255,0.05)',
    background: 'rgba(255,255,255,0.02)',
  },
  logoBox: {
    display: 'flex', alignItems: 'center', gap: '12px',
  },
  logoBadge: {
    width: '40px', height: '40px', borderRadius: '12px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '14px', fontWeight: '800', color: '#fff',
    boxShadow: '0 0 30px rgba(99,102,241,0.5)',
  },
  logoName: { fontSize: '18px', fontWeight: '700', color: '#f1f5f9' },
  heroTitle: {
    fontSize: '48px', fontWeight: '800', lineHeight: '1.1',
    background: 'linear-gradient(135deg, #f1f5f9 0%, #94a3b8 100%)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    marginBottom: '16px',
  },
  heroPurple: {
    background: 'linear-gradient(135deg, #818cf8, #c084fc, #f472b6)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  heroDesc: { fontSize: '15px', color: '#64748b', lineHeight: '1.7', maxWidth: '460px' },
  statsRow: { display: 'flex', gap: '16px', marginTop: '40px' },
  statCard: {
    flex: 1, padding: '20px', borderRadius: '16px',
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
    backdropFilter: 'blur(10px)',
  },
  statVal: { fontSize: '26px', fontWeight: '800', color: '#f1f5f9', marginBottom: '4px' },
  statLabel: { fontSize: '11px', color: '#475569' },
  testimonial: {
    padding: '20px', borderRadius: '16px', marginTop: '32px',
    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
    backdropFilter: 'blur(10px)',
  },
  formBox: { width: '100%' },
  formTitle: { fontSize: '28px', fontWeight: '800', color: '#f1f5f9', marginBottom: '6px' },
  formSub: { fontSize: '13px', color: '#475569', marginBottom: '28px' },
  label: { fontSize: '11px', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' },
  input: {
    width: '100%', padding: '11px 14px', borderRadius: '10px',
    background: '#0f172a', border: '1px solid #1e293b',
    color: '#e2e8f0', fontSize: '13px', outline: 'none',
    fontFamily: 'Inter, sans-serif', transition: 'border-color 0.2s',
  },
  btn: {
    width: '100%', padding: '12px', borderRadius: '10px', border: 'none',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#fff', fontSize: '14px', fontWeight: '700',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    boxShadow: '0 8px 25px rgba(99,102,241,0.35)',
    transition: 'all 0.2s', marginTop: '8px',
  },
  demoBox: {
    marginTop: '20px', padding: '12px 14px', borderRadius: '10px',
    background: '#0f172a', border: '1px solid #1e293b',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
}

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '' })
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      if (isRegister) {
        await authAPI.register(form)
        toast.success("Ro'yxatdan o'tdingiz!")
        setIsRegister(false)
      } else {
        const res = await authAPI.login({ email: form.email, password: form.password })
        setAuth(res.data.user, res.data.access_token)
        navigate('/dashboard')
      }
    } catch (err) { toast.error(err.response?.data?.detail || 'Xatolik') }
    finally { setLoading(false) }
  }

  const inputStyle = (focused) => ({
    ...S.input,
    borderColor: focused ? '#6366f1' : '#1e293b',
  })

  return (
    <div style={S.page}>
      <div style={S.orb1} /><div style={S.orb2} />

      {/* Left */}
      <div style={S.left}>
        <div style={S.logoBox}>
          <div style={S.logoBadge}>AI</div>
          <span style={S.logoName}>AI Education</span>
        </div>

        <div>
          <div style={S.heroTitle}>
            Aqlli ta'lim<br />
            <span style={S.heroPurple}>kelajagingiz uchun</span>
          </div>
          <p style={S.heroDesc}>
            Sungiy intellekt texnologiyalari yordamida har bir talabaning kuchsiz tomonlarini aniqlagan holda, eng mos o'quv materiallarini tavsiya etuvchi platforma.
          </p>

          <div style={S.statsRow}>
            {[['2,500+','Faol talabalar'],['10,000+','O\'quv materiallari'],['98%','Muvaffaqiyat darajasi']].map(([v,l])=>(
              <div key={l} style={S.statCard}>
                <div style={S.statVal}>{v}</div>
                <div style={S.statLabel}>{l}</div>
              </div>
            ))}
          </div>

          <div style={S.testimonial}>
            <div style={{ display:'flex', gap:'12px', alignItems:'flex-start' }}>
              <div style={{ ...S.logoBadge, width:'38px', height:'38px', flexShrink:0, boxShadow:'none' }}>D</div>
              <div>
                <p style={{ fontSize:'13px', color:'#94a3b8', lineHeight:'1.6', fontStyle:'italic' }}>
                  "AI Education tufayli Matematika bahom 2.5 dan 4.8 ga ko'tarildi. Tavsiya etilgan materiallar juda aniq va foydali edi!"
                </p>
                <p style={{ fontSize:'11px', color:'#334155', marginTop:'8px' }}>Demo Talaba · CS-21 guruh</p>
              </div>
            </div>
          </div>
        </div>

        <p style={{ fontSize:'11px', color:'#1e293b' }}>© 2024 AI Education Ecosystem. Barcha huquqlar himoyalangan.</p>
      </div>

      {/* Right - Form */}
      <div style={S.right}>
        <div style={S.formBox}>
          <div style={S.formTitle}>{isRegister ? 'Hisob yaratish' : 'Xush kelibsiz!'}</div>
          <div style={S.formSub}>{isRegister ? "Ma'lumotlaringizni to'ldiring" : 'Hisobingizga kiring va o\'rganing'}</div>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            {isRegister && (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                {[['first_name','Ism','Jasur'],['last_name','Familiya','Karimov']].map(([name,label,ph])=>(
                  <div key={name}>
                    <label style={S.label}>{label}</label>
                    <input name={name} value={form[name]} onChange={handleChange} required placeholder={ph}
                      style={S.input} onFocus={e=>e.target.style.borderColor='#6366f1'} onBlur={e=>e.target.style.borderColor='#1e293b'} />
                  </div>
                ))}
              </div>
            )}
            {[['email','Email','email','demo@student.uz'],['password','Parol','password','••••••••']].map(([name,label,type,ph])=>(
              <div key={name}>
                <label style={S.label}>{label}</label>
                <input name={name} type={type} value={form[name]} onChange={handleChange} required placeholder={ph}
                  style={S.input} onFocus={e=>e.target.style.borderColor='#6366f1'} onBlur={e=>e.target.style.borderColor='#1e293b'} />
              </div>
            ))}

            <button type="submit" disabled={loading} style={{ ...S.btn, opacity: loading ? 0.6 : 1 }}>
              {loading ? 'Yuklanmoqda...' : isRegister ? "Ro'yxatdan o'tish" : 'Kirish →'}
            </button>
          </form>

          <p style={{ textAlign:'center', fontSize:'12px', color:'#334155', marginTop:'20px' }}>
            {isRegister ? 'Hisobingiz bormi? ' : "Hisobingiz yo'qmi? "}
            <button onClick={()=>setIsRegister(!isRegister)}
              style={{ color:'#818cf8', fontWeight:'600', background:'none', border:'none', cursor:'pointer', fontFamily:'Inter,sans-serif', fontSize:'12px' }}>
              {isRegister ? 'Kirish' : "Ro'yxatdan o'ting"}
            </button>
          </p>

          <div style={S.demoBox}>
            <div>
              <p style={{ fontSize:'10px', color:'#334155', marginBottom:'2px' }}>Demo hisob (tez kirish)</p>
              <p style={{ fontSize:'12px', color:'#64748b' }}>demo@student.uz · demo123</p>
            </div>
            <button
              onClick={()=>setForm({...form, email:'demo@student.uz', password:'demo123'})}
              style={{ padding:'6px 14px', borderRadius:'8px', border:'1px solid #1e293b', background:'#111827',
                color:'#818cf8', fontSize:'11px', fontWeight:'600', cursor:'pointer', fontFamily:'Inter,sans-serif' }}>
              Avtoto'ldirish
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
