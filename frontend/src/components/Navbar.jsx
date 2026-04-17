import { Link, useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) =>
    location.pathname === path ? 'text-blue-600 font-semibold' : 'text-slate-600 hover:text-blue-600'

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
      <Link to="/dashboard" className="text-xl font-bold text-blue-700 tracking-tight">
        AI Education
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/dashboard" className={`text-sm transition ${isActive('/dashboard')}`}>
          Dashboard
        </Link>
        {user?.role === 'admin' && (
          <Link to="/admin" className={`text-sm transition ${isActive('/admin')}`}>
            Admin Panel
          </Link>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-500">
          {user?.first_name} {user?.last_name}
        </span>
        <button
          onClick={handleLogout}
          className="text-sm bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition"
        >
          Chiqish
        </button>
      </div>
    </nav>
  )
}
