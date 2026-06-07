import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { logout } from '../api/auth'

const NAV_ITEMS = [
  { to: '/payments', icon: 'account_balance_wallet', label: 'Métodos de pago' },
  { to: '/profile',  icon: 'person_outline',         label: 'Perfil' },
]

export default function Layout({ children }) {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const isActive = (to) => pathname === to || pathname.startsWith(to + '/')

  const handleLogout = async () => {
    try {
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) await logout(refresh)
    } catch { /* proceed with local logout */ }
    logoutUser()
    toast.success('Sesión cerrada')
    navigate('/login')
  }

  return (
    <div className="bg-background text-on-surface min-h-screen">
      {/* ── Sidebar desktop ── */}
      <aside className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 z-50 bg-surface-container-lowest border-r border-outline-variant/20 shadow-2xl py-lg">
        {/* Brand */}
        <div className="px-lg mb-xl">
          <h1 className="text-headline-md font-bold text-primary">VaultGlass</h1>
          <p className="text-on-surface-variant text-label-sm mt-xs">Secure Wealth</p>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-xs px-md">
          {NAV_ITEMS.map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-md px-md py-md rounded-xl transition-all duration-200 font-medium ${
                isActive(to)
                  ? 'bg-primary-container/30 text-primary-fixed-dim border-l-4 border-primary'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high hover:translate-x-1'
              }`}
            >
              <span
                className="material-symbols-outlined"
                style={isActive(to) ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {icon}
              </span>
              <span className="text-body-md">{label}</span>
            </Link>
          ))}
        </nav>

        {/* Add button */}
        <div className="px-md mt-lg">
          <Link
            to="/payments/new"
            className="btn-primary w-full justify-center py-md text-label-md"
          >
            <span className="material-symbols-outlined mr-xs text-sm">add</span>
            Agregar método
          </Link>
        </div>

        {/* Footer */}
        <div className="mt-auto px-md mb-sm space-y-xs">
          <div className="flex items-center gap-sm px-md py-sm text-on-surface-variant text-label-sm">
            <span className="material-symbols-outlined text-sm">person</span>
            <span className="truncate">{user?.email}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:text-error w-full rounded-xl hover:bg-surface-container-high transition-all"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span className="text-label-md">Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="md:ml-64 flex flex-col min-h-screen">
        {/* Top bar mobile */}
        <header className="md:hidden sticky top-0 z-40 bg-surface/80 backdrop-blur-xl flex items-center justify-between px-lg h-14 border-b border-outline-variant/30">
          <h1 className="text-lg font-bold text-primary">VaultGlass</h1>
          <button onClick={handleLogout} className="text-on-surface-variant hover:text-error transition-colors">
            <span className="material-symbols-outlined">logout</span>
          </button>
        </header>

        <main className="flex-1 pb-20 md:pb-0">
          {children}
        </main>

        {/* Bottom nav mobile */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl border-t border-outline-variant/30 flex justify-around items-center h-16 z-50 px-md">
          {NAV_ITEMS.map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-xs transition-colors ${
                isActive(to) ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              <span
                className="material-symbols-outlined"
                style={isActive(to) ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {icon}
              </span>
              <span className="text-label-sm">{label.split(' ')[0]}</span>
            </Link>
          ))}
          <Link
            to="/payments/new"
            className="flex flex-col items-center gap-xs text-on-surface-variant"
          >
            <span className="material-symbols-outlined">add_circle</span>
            <span className="text-label-sm">Agregar</span>
          </Link>
        </nav>
      </div>
    </div>
  )
}
