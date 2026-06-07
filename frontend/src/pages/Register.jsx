import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { register } from '../api/auth'
import { useAuth } from '../contexts/AuthContext'

function Field({ name, label, type = 'text', autoComplete, placeholder, icon, value, onChange, error }) {
  return (
    <div className="space-y-xs">
      <label className="label" htmlFor={name}>{label}</label>
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-md flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
          <span className="material-symbols-outlined text-sm">{icon}</span>
        </div>
        <input
          id={name} name={name} type={type} autoComplete={autoComplete}
          value={value} onChange={onChange}
          placeholder={placeholder}
          className={`input pl-10 ${error ? 'border-error/60 focus:border-error focus:ring-error/30' : ''}`}
        />
      </div>
      {error && (
        <p className="text-label-sm text-error flex items-center gap-xs px-xs">
          <span className="material-symbols-outlined text-xs">error</span>
          {error}
        </p>
      )}
    </div>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const { loginSuccess } = useAuth()
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', password_confirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    setErrors((err) => ({ ...err, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.password_confirm) {
      setErrors({ password_confirm: 'Las contraseñas no coinciden.' })
      return
    }
    setLoading(true)
    try {
      const { data } = await register(form)
      loginSuccess(data)
      toast.success('¡Cuenta creada correctamente!')
      navigate('/payments')
    } catch (err) {
      const data = err.response?.data
      if (data) {
        setErrors(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])))
      } else {
        toast.error('Error de conexión.')
      }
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
          'radial-gradient(circle at 80% 20%, rgba(99,102,241,0.08) 0%, transparent 40%), radial-gradient(circle at 20% 80%, rgba(192,193,255,0.05) 0%, transparent 40%)',
      }}
    >
      <div className="hidden lg:block absolute top-[10%] left-[10%] w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />

      <div className="w-full max-w-[480px] relative z-10">
        <div className="flex flex-col items-center mb-xl">
          <div className="w-16 h-16 rounded-xl bg-primary-container/20 flex items-center justify-center border border-primary/30 mb-md shadow-primary-glow">
            <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              shield
            </span>
          </div>
          <h1 className="text-headline-md font-bold text-primary">VaultGlass</h1>
          <p className="text-label-md text-on-surface-variant mt-xs">Crea tu cuenta segura</p>
        </div>

        <div className="glass-panel rounded-2xl p-lg shadow-2xl">
          <h2 className="text-headline-md font-semibold text-center mb-lg">Crear cuenta</h2>

          <form onSubmit={handleSubmit} className="space-y-md" noValidate>
            <div className="grid grid-cols-2 gap-md">
              <Field name="first_name" label="Nombre"   icon="person" autoComplete="given-name"  placeholder="Ana"    value={form.first_name}    onChange={handleChange} error={errors.first_name} />
              <Field name="last_name"  label="Apellido" icon="person" autoComplete="family-name" placeholder="García" value={form.last_name}     onChange={handleChange} error={errors.last_name} />
            </div>
            <Field name="email"            label="Correo electrónico"   type="email"    icon="mail"       autoComplete="email"        placeholder="tu@correo.com" value={form.email}            onChange={handleChange} error={errors.email} />
            <Field name="password"         label="Contraseña"           type="password" icon="lock"       autoComplete="new-password" placeholder="••••••••"      value={form.password}         onChange={handleChange} error={errors.password} />
            <Field name="password_confirm" label="Confirmar contraseña" type="password" icon="lock_reset" autoComplete="new-password" placeholder="••••••••"      value={form.password_confirm} onChange={handleChange} error={errors.password_confirm} />

            <button type="submit" disabled={loading} className="btn-primary w-full py-md mt-sm">
              {loading ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
          </form>

          <p className="mt-lg text-center text-label-md text-on-surface-variant">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
