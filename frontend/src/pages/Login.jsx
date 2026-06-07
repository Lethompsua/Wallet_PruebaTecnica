import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { login } from '../api/auth'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { loginSuccess } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await login(form)
      loginSuccess({ tokens: { access: data.access, refresh: data.refresh }, user: data.user })
      toast.success(`Bienvenido, ${data.user.first_name}`)
      navigate('/payments')
    } catch {
      setError('Credenciales incorrectas. Verifica tu email y contraseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative px-margin-mobile py-xl"
      style={{
        backgroundColor: '#051424',
        backgroundImage:
          'radial-gradient(circle at 20% 30%, rgba(99,102,241,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(192,193,255,0.05) 0%, transparent 40%)',
      }}
    >
      {/* Decorative blobs */}
      <div className="hidden lg:block absolute top-[15%] right-[10%] w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />
      <div className="hidden lg:block absolute bottom-[10%] left-[5%] w-80 h-80 bg-tertiary-container/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[440px] relative z-10">
        {/* Brand */}
        <div className="flex flex-col items-center mb-xl">
          <div className="w-16 h-16 rounded-xl bg-primary-container/20 flex items-center justify-center border border-primary/30 mb-md shadow-primary-glow">
            <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              shield
            </span>
          </div>
          <h1 className="text-headline-md font-bold text-primary tracking-tight">VaultGlass</h1>
          <p className="text-label-md text-on-surface-variant mt-xs">Secure Wealth Management</p>
        </div>

        {/* Card */}
        <div className="glass-panel rounded-2xl p-lg shadow-2xl">
          <h2 className="text-headline-md font-semibold text-center mb-lg">Iniciar sesión</h2>

          <form onSubmit={handleSubmit} className="space-y-md" noValidate>
            {error && (
              <div className="flex items-center gap-sm bg-error-container/30 border border-error/30 text-error text-label-md rounded-xl px-md py-sm">
                <span className="material-symbols-outlined text-sm">error</span>
                {error}
              </div>
            )}

            <div className="space-y-xs">
              <label className="label" htmlFor="email">Correo electrónico</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-md flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                  <span className="material-symbols-outlined text-sm">mail</span>
                </div>
                <input
                  id="email" name="email" type="email" autoComplete="email" required
                  value={form.email} onChange={handleChange}
                  className="input pl-10"
                  placeholder="tu@correo.com"
                />
              </div>
            </div>

            <div className="space-y-xs">
              <label className="label" htmlFor="password">Contraseña</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-md flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                  <span className="material-symbols-outlined text-sm">lock</span>
                </div>
                <input
                  id="password" name="password" type="password" autoComplete="current-password" required
                  value={form.password} onChange={handleChange}
                  className="input pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-md mt-sm">
              {loading ? 'Iniciando sesión…' : 'Iniciar sesión'}
            </button>
          </form>

          <p className="mt-lg text-center text-label-md text-on-surface-variant">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Crear cuenta
            </Link>
          </p>
        </div>

        {/* Security badge */}
        <div className="mt-xl flex items-center justify-center gap-md opacity-50">
          <div className="flex items-center gap-xs">
            <span className="material-symbols-outlined text-sm">verified_user</span>
            <span className="text-label-sm uppercase tracking-widest">AES-128 Encrypted</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-outline-variant" />
          <div className="flex items-center gap-xs">
            <span className="material-symbols-outlined text-sm">lock</span>
            <span className="text-label-sm uppercase tracking-widest">JWT Secured</span>
          </div>
        </div>
      </div>
    </div>
  )
}
