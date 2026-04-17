import { useNavigate } from 'react-router-dom'

export default function MaterialPage() {
  const navigate = useNavigate()
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'#080c14', padding:'24px' }}>
      <div style={{ textAlign:'center', maxWidth:'480px' }}>
        <div style={{ width:'96px', height:'96px', borderRadius:'24px',
          background:'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.2))',
          border:'1px solid rgba(99,102,241,0.3)', display:'flex', alignItems:'center',
          justifyContent:'center', fontSize:'42px', margin:'0 auto 28px' }}>
          📚
        </div>

        <h1 style={{ fontSize:'28px', fontWeight:'800', color:'#f1f5f9', marginBottom:'12px',
          background:'linear-gradient(135deg, #818cf8, #a855f7)', WebkitBackgroundClip:'text',
          WebkitTextFillColor:'transparent' }}>
          Tez kunda!
        </h1>

        <p style={{ fontSize:'15px', color:'#475569', lineHeight:'1.7', marginBottom:'8px' }}>
          Bu yerda o'quv materiallari joylashtiriladi.
        </p>
        <p style={{ fontSize:'13px', color:'#334155', lineHeight:'1.6', marginBottom:'36px' }}>
          Video darslar, PDF qo'llanmalar va testlar qo'shilishi ustida ishlanmoqda.
        </p>

        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
          padding:'10px 20px', borderRadius:'99px', background:'rgba(99,102,241,0.1)',
          border:'1px solid rgba(99,102,241,0.2)', marginBottom:'32px', display:'inline-flex' }}>
          <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#818cf8',
            animation:'pulse 1.5s infinite', display:'inline-block' }}/>
          <span style={{ fontSize:'12px', color:'#818cf8', fontWeight:'600' }}>Ishlab chiqilmoqda</span>
        </div>

        <div>
          <button onClick={() => navigate(-1)} style={{ padding:'12px 28px', borderRadius:'12px',
            background:'linear-gradient(135deg, #6366f1, #a855f7)', border:'none', color:'#fff',
            fontSize:'14px', fontWeight:'700', cursor:'pointer' }}>
            ← Orqaga qaytish
          </button>
        </div>
      </div>
    </div>
  )
}
