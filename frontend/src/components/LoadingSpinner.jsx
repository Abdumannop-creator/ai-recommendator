export default function LoadingSpinner({ text = 'Yuklanmoqda...' }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      height:'60vh', gap:'16px' }}>
      <div style={{ position:'relative', width:'48px', height:'48px' }}>
        <div style={{ position:'absolute', inset:0, borderRadius:'50%', border:'3px solid #1e293b' }}/>
        <div style={{ position:'absolute', inset:0, borderRadius:'50%',
          border:'3px solid transparent', borderTopColor:'#6366f1',
          animation:'spin 0.8s linear infinite' }}/>
      </div>
      <p style={{ fontSize:'13px', color:'#475569', fontFamily:'Inter,sans-serif' }}>{text}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
