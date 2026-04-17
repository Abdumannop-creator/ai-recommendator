import { useEffect, useState } from 'react'
import { adminAPI, coursesAPI, gradesAPI } from '../api'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

const card = { background:'#0c111d', border:'1px solid #1e293b', borderRadius:'16px' }

const inputStyle = {
  width:'100%', padding:'10px 14px', borderRadius:'10px',
  background:'#0f172a', border:'1px solid #1e293b',
  color:'#e2e8f0', fontSize:'13px', outline:'none',
  fontFamily:'Inter,sans-serif', transition:'border-color 0.2s',
}

const labelStyle = {
  fontSize:'11px', fontWeight:'600', color:'#475569',
  display:'block', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.05em',
}

const Inp = (props) => (
  <input {...props} style={inputStyle}
    onFocus={e=>e.target.style.borderColor='#6366f1'}
    onBlur={e=>e.target.style.borderColor='#1e293b'}/>
)
const Sel = ({children,...props}) => (
  <select {...props} style={{ ...inputStyle, background:'#0f172a' }}
    onFocus={e=>e.target.style.borderColor='#6366f1'}
    onBlur={e=>e.target.style.borderColor='#1e293b'}>
    {children}
  </select>
)

export default function AdminPanel() {
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('students')
  const [gf, setGf] = useState({ user_id:'', course_id:'', grade:'', date:'' })
  const [cf, setCf] = useState({ name:'', credits:3, semester:1, description:'' })

  useEffect(() => {
    Promise.all([adminAPI.getStudents(), coursesAPI.getAll()])
      .then(([s,c]) => { setStudents(s.data); setCourses(c.data) })
      .catch(() => toast.error('Yuklashda xatolik'))
      .finally(() => setLoading(false))
  }, [])

  const deleteStudent = async (id) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return
    await adminAPI.deleteStudent(id).then(() => {
      setStudents(s => s.filter(x=>x.id!==id)); toast.success("O'chirildi")
    }).catch(()=>toast.error('Xatolik'))
  }

  const addGrade = async (e) => {
    e.preventDefault()
    await gradesAPI.add({ ...gf, user_id:+gf.user_id, course_id:+gf.course_id, grade:+gf.grade })
      .then(()=>{ toast.success("Baho qo'shildi!"); setGf({user_id:'',course_id:'',grade:'',date:''}) })
      .catch(()=>toast.error('Xatolik'))
  }

  const addCourse = async (e) => {
    e.preventDefault()
    await coursesAPI.create(cf)
      .then(r=>{ setCourses(c=>[...c,r.data]); toast.success("Fan qo'shildi!"); setCf({name:'',credits:3,semester:1,description:''}) })
      .catch(()=>toast.error('Xatolik'))
  }

  if (loading) return <LoadingSpinner/>

  const TABS = [
    { id:'students', label:'Talabalar', count:students.length },
    { id:'grades',   label:"Baho qo'shish" },
    { id:'courses',  label:"Fan qo'shish" },
  ]

  return (
    <div style={{ padding:'28px', maxWidth:'1400px' }}>
      {/* Header */}
      <div style={{ marginBottom:'28px' }}>
        <h1 style={{ fontSize:'24px', fontWeight:'800', color:'#f1f5f9', marginBottom:'4px' }}>Admin Panel</h1>
        <p style={{ fontSize:'13px', color:'#475569' }}>Tizimni boshqarish va nazorat qilish</p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'14px', marginBottom:'24px' }}>
        {[
          { label:'Talabalar', val:students.length, icon:'👨‍🎓', color:'#818cf8' },
          { label:'Fanlar',    val:courses.length,  icon:'📚', color:'#34d399' },
          { label:'Materiallar', val:'200+',         icon:'🎬', color:'#fb923c' },
          { label:'Jami baholar', val:'2,500+',      icon:'📊', color:'#f472b6' },
        ].map(s=>(
          <div key={s.label} style={{ ...card, padding:'20px' }}>
            <div style={{ fontSize:'24px', marginBottom:'10px' }}>{s.icon}</div>
            <div style={{ fontSize:'26px', fontWeight:'800', color:s.color, marginBottom:'2px' }}>{s.val}</div>
            <div style={{ fontSize:'11px', color:'#475569' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'4px', padding:'4px', background:'#0c111d',
        border:'1px solid #1e293b', borderRadius:'12px', width:'fit-content', marginBottom:'20px' }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            padding:'8px 18px', borderRadius:'8px', border:'none', fontFamily:'Inter,sans-serif',
            fontSize:'12px', fontWeight:'600', cursor:'pointer', transition:'all 0.15s',
            background: tab===t.id ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent',
            color: tab===t.id ? '#fff' : '#475569',
            boxShadow: tab===t.id ? '0 4px 14px rgba(99,102,241,0.3)' : 'none',
          }}>
            {t.label}{t.count!==undefined && <span style={{ opacity:0.6, marginLeft:'6px' }}>{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Students */}
      {tab==='students' && (
        <div style={{ ...card, overflow:'hidden' }}>
          <div style={{ padding:'18px 24px', borderBottom:'1px solid #1e293b' }}>
            <h3 style={{ fontSize:'14px', fontWeight:'700', color:'#f1f5f9' }}>Barcha talabalar ({students.length})</h3>
          </div>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid #1e293b' }}>
                  {['ID','Ism Familiya','Email','Sana','Amal'].map(h=>(
                    <th key={h} style={{ padding:'12px 20px', textAlign:'left', fontSize:'10px',
                      fontWeight:'600', color:'#334155', textTransform:'uppercase', letterSpacing:'0.06em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s,i)=>(
                  <tr key={s.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.5)',
                    background: i%2===0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                    <td style={{ padding:'14px 20px', fontSize:'12px', color:'#334155' }}>#{s.id}</td>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                        <div style={{ width:'32px', height:'32px', borderRadius:'50%', flexShrink:0,
                          background:'linear-gradient(135deg,#6366f1,#a855f7)',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          fontSize:'11px', fontWeight:'700', color:'#fff' }}>
                          {s.first_name?.[0]}{s.last_name?.[0]}
                        </div>
                        <span style={{ fontSize:'13px', fontWeight:'600', color:'#e2e8f0' }}>
                          {s.first_name} {s.last_name}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding:'14px 20px', fontSize:'12px', color:'#475569' }}>{s.email}</td>
                    <td style={{ padding:'14px 20px', fontSize:'11px', color:'#334155' }}>
                      {s.created_at ? new Date(s.created_at).toLocaleDateString('uz-UZ') : '—'}
                    </td>
                    <td style={{ padding:'14px 20px' }}>
                      <button onClick={()=>deleteStudent(s.id)}
                        style={{ fontSize:'11px', color:'#f87171', background:'rgba(239,68,68,0.08)',
                          border:'1px solid rgba(239,68,68,0.2)', borderRadius:'8px',
                          padding:'4px 12px', cursor:'pointer', fontFamily:'Inter,sans-serif', fontWeight:'600' }}>
                        O'chirish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Grade */}
      {tab==='grades' && (
        <div style={{ ...card, padding:'28px', maxWidth:'500px' }}>
          <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#f1f5f9', marginBottom:'20px' }}>Baho qo'shish</h3>
          <form onSubmit={addGrade} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            <div>
              <label style={labelStyle}>Talaba</label>
              <Sel value={gf.user_id} onChange={e=>setGf({...gf,user_id:e.target.value})} required>
                <option value="">Talabani tanlang...</option>
                {students.map(s=><option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}
              </Sel>
            </div>
            <div>
              <label style={labelStyle}>Fan</label>
              <Sel value={gf.course_id} onChange={e=>setGf({...gf,course_id:e.target.value})} required>
                <option value="">Fanni tanlang...</option>
                {courses.map(c=><option key={c.course_id} value={c.course_id}>{c.name}</option>)}
              </Sel>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
              <div>
                <label style={labelStyle}>Baho (1.0 – 5.0)</label>
                <Inp type="number" min="1" max="5" step="0.1" placeholder="3.5"
                  value={gf.grade} onChange={e=>setGf({...gf,grade:e.target.value})} required/>
              </div>
              <div>
                <label style={labelStyle}>Sana</label>
                <Inp type="date" value={gf.date} onChange={e=>setGf({...gf,date:e.target.value})} required/>
              </div>
            </div>
            <button type="submit" style={{ padding:'12px', borderRadius:'10px', border:'none',
              background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff',
              fontSize:'13px', fontWeight:'700', cursor:'pointer', fontFamily:'Inter,sans-serif',
              boxShadow:'0 6px 20px rgba(99,102,241,0.3)' }}>
              ✓ Baho qo'shish
            </button>
          </form>
        </div>
      )}

      {/* Add Course */}
      {tab==='courses' && (
        <div style={{ ...card, padding:'28px', maxWidth:'500px' }}>
          <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#f1f5f9', marginBottom:'20px' }}>Yangi fan qo'shish</h3>
          <form onSubmit={addCourse} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            <div>
              <label style={labelStyle}>Fan nomi</label>
              <Inp placeholder="Masalan: Veb dasturlash" value={cf.name}
                onChange={e=>setCf({...cf,name:e.target.value})} required/>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
              <div>
                <label style={labelStyle}>Kredit soni</label>
                <Inp type="number" min="1" max="6" value={cf.credits}
                  onChange={e=>setCf({...cf,credits:+e.target.value})}/>
              </div>
              <div>
                <label style={labelStyle}>Semestr</label>
                <Inp type="number" min="1" max="8" value={cf.semester}
                  onChange={e=>setCf({...cf,semester:+e.target.value})}/>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Tavsif (ixtiyoriy)</label>
              <Inp placeholder="Fan haqida qisqacha..." value={cf.description}
                onChange={e=>setCf({...cf,description:e.target.value})}/>
            </div>
            <button type="submit" style={{ padding:'12px', borderRadius:'10px', border:'none',
              background:'linear-gradient(135deg,#059669,#0d9488)', color:'#fff',
              fontSize:'13px', fontWeight:'700', cursor:'pointer', fontFamily:'Inter,sans-serif',
              boxShadow:'0 6px 20px rgba(5,150,105,0.3)' }}>
              + Fan qo'shish
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
