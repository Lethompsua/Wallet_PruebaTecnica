import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { logout } from '../api/auth'

export default function Navbar() {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    try {
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) await logout(refresh)
    } catch {
      // proceed with local logout regardless
    }
    logoutUser()
    toast.success('Sesión cerrada')
    navigate('/login')
  }

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        <Link to="/payments" className="flex items-center gap-2 font-semibold text-blue-700 text-lg">
          <span className="text-xl">💳</span>
          <span>Wallet Segura</span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            to="/payments"
            className={`btn-ghost text-sm px-3 py-1.5 ${isActive('/payments') ? 'bg-blue-50 text-blue-700' : ''}`}
          >
            Métodos de pago
          </Link>
          <Link
            to="/profile"
            className={`btn-ghost text-sm px-3 py-1.5 ${isActive('/profile') ? 'bg-blue-50 text-blue-700' : ''}`}
          >
            Perfil
          </Link>
          <div className="w-px h-5 bg-slate-200 mx-1" />
          <span className="text-sm text-slate-500 hidden sm:block">{user?.email}</span>
          <button onClick={handleLogout} className="btn-ghost text-sm px-3 py-1.5 text-red-600 hover:bg-red-50">
            Salir
          </button>
        </div>
      </div>
    </nav>
  )
}
