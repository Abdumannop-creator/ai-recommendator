import { NavLink, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

const S = {
  wrap: {
    position: 'fixed', top: 0, left: 0, bottom: 0, width: '260px',
    background: '#0c111d', borderRight: '1px solid #1e293b',
    display: 'flex', flexDirection: 'column', zIndex: 50,
  },
  logo: {
    padding: '20px 20px 16px',
    borderBottom: '1px solid #1e293b',
    display: 'flex', alignItems: 'center', gap: '10px',
  },
  logoBox: {
    width: '36px', height: '36px', borderRadius: '10px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: '700', color: '#fff',
    boxShadow: '0 0 20px rgba(99,102,241,0.4)',
  },
  logoText: { fontSize: '15px', fontWeight: '600', color: '#f1f5f9' },
  logoSub: { fontSize: '11px', color: '#475569', marginTop: '1px' },
  nav: { flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: '2px' },
  section: { fontSize: '10px', fontWeight: '600', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '8px 10px 6px' },
  bottom: { padding: '12px 10px', borderTop: '1px solid #1e293b' },
  userBox: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '10px', borderRadius: '10px',
    background: '#111827', marginBottom: '6px',
  },
  avatar: {
    width: '32px', height: '32px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '700', color: '#fff', flexShrink: 0,
  },
  userName: { fontSize: '12px', fontWeight: '600', color: '#e2e8f0' },
  userRole: { fontSize: '10px', color: '#475569', marginTop: '1px' },
}

const NavItem = ({ to, icon, label }) => (
  <NavLink to={to} style={({ isActive }) => ({
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '9px 12px', borderRadius: '8px', textDecoration: 'none',
    fontSize: '13px', fontWeight: '500', transition: 'all 0.15s',
    background: isActive ? 'rgba(99,102,241,0.15)' : 'transparent',
    color: isActive ? '#818cf8' : '#64748b',
    border: isActive ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
  })}>
    <span style={{ fontSize: '16px' }}>{icon}</span>
    {label}
  </NavLink>
)

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  return (
    <aside style={S.wrap}>
      <div style={S.logo}>
        <div style={S.logoBox}>AI</div>
        <div>
          <div style={S.logoText}>AI Education</div>
          <div style={S.logoSub}>Ecosystem</div>
        </div>
      </div>

      <nav style={S.nav}>
        <div style={S.section}>Bosh sahifa</div>
        <NavItem to="/dashboard" icon="⬛" label="Dashboard" />
        {user?.role === 'admin' && (
          <>
            <div style={{ ...S.section, marginTop: '8px' }}>Boshqaruv</div>
            <NavItem to="/admin" icon="⚙️" label="Admin Panel" />
          </>
        )}
      </nav>

      <div style={S.bottom}>
        <div style={S.userBox}>
          <div style={S.avatar}>{user?.first_name?.[0]}{user?.last_name?.[0]}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={S.userName} className="truncate">{user?.first_name} {user?.last_name}</div>
            <div style={S.userRole}>{user?.role === 'admin' ? '🔑 Admin' : '🎓 Talaba'}</div>
          </div>
        </div>
        <button
          onClick={() => { logout(); toast.success('Chiqildi'); navigate('/login') }}
          style={{
            width: '100%', padding: '8px 12px', borderRadius: '8px', border: 'none',
            background: 'transparent', color: '#475569', fontSize: '12px', fontWeight: '500',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.target.style.background = 'rgba(239,68,68,0.1)'; e.target.style.color = '#f87171' }}
          onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#475569' }}
        >
          ↪ Chiqish
        </button>
      </div>
    </aside>
  )
}
