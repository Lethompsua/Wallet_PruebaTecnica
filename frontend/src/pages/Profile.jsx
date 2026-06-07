import { useState } from 'react'
import toast from 'react-hot-toast'
import Layout from '../components/Layout'
import { useAuth } from '../contexts/AuthContext'
import { updateProfile } from '../api/auth'

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateProfile(form)
      await refreshUser()
      toast.success('Perfil actualizado')
      setEditing(false)
    } catch (err) {
      const data = err.response?.data
      if (data) setErrors(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])))
      else toast.error('Error al actualizar.')
    } finally {
      setLoading(false)
    }
  }

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase()

  return (
    <Layout>
      <div className="px-margin-mobile md:px-margin-desktop py-lg max-w-7xl mx-auto space-y-xl">
        {/* Profile header */}
        <section className="glass-card rounded-2xl p-lg flex flex-col md:flex-row items-center gap-xl relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

          {/* Avatar */}
          <div className="relative">
            <div className="h-24 w-24 rounded-2xl bg-primary-container/30 border-2 border-primary/30 flex items-center justify-center text-3xl font-bold text-primary">
              {initials}
            </div>
          </div>

          <div className="text-center md:text-left relative z-10">
            <h2 className="text-headline-lg font-bold text-primary-fixed-dim">{user?.full_name}</h2>
            <p className="text-on-surface-variant text-body-lg">{user?.email}</p>
            <div className="mt-sm flex flex-wrap justify-center md:justify-start gap-sm">
              <span className="badge-active">
                <span className="material-symbols-outlined text-xs mr-xs" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                Cuenta verificada
              </span>
            </div>
          </div>

          <div className="md:ml-auto flex gap-md relative z-10">
            {!editing && (
              <button
                onClick={() => { setEditing(true); setForm({ first_name: user?.first_name || '', last_name: user?.last_name || '' }) }}
                className="btn-secondary"
              >
                <span className="material-symbols-outlined mr-xs text-sm">edit</span>
                Editar perfil
              </button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
          {/* Left: personal info */}
          <div className="lg:col-span-7 space-y-xl">
            <section className="glass-card rounded-2xl p-lg">
              <div className="flex items-center gap-md mb-xl">
                <span className="material-symbols-outlined text-primary">person</span>
                <h3 className="text-headline-md font-semibold">Información personal</h3>
              </div>

              {!editing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                  {[
                    { label: 'Nombre', value: user?.first_name },
                    { label: 'Apellido', value: user?.last_name },
                    { label: 'Correo electrónico', value: user?.email },
                    { label: 'Miembro desde', value: user?.date_joined ? new Date(user.date_joined).toLocaleDateString('es-MX', { year: 'numeric', month: 'long' }) : '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="space-y-xs">
                      <p className="label">{label}</p>
                      <p className="text-body-md text-on-surface">{value || '—'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                    <div className="space-y-xs">
                      <label className="label">Nombre</label>
                      <input
                        className={`input ${errors.first_name ? 'border-error/60' : ''}`}
                        value={form.first_name}
                        onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
                      />
                      {errors.first_name && <p className="text-label-sm text-error">{errors.first_name}</p>}
                    </div>
                    <div className="space-y-xs">
                      <label className="label">Apellido</label>
                      <input
                        className={`input ${errors.last_name ? 'border-error/60' : ''}`}
                        value={form.last_name}
                        onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                      />
                      {errors.last_name && <p className="text-label-sm text-error">{errors.last_name}</p>}
                    </div>
                  </div>
                  <div className="flex gap-md">
                    <button type="submit" disabled={loading} className="btn-primary">
                      {loading ? 'Guardando…' : 'Guardar cambios'}
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>

          {/* Right: stats */}
          <div className="lg:col-span-5 space-y-xl">
            <section className="glass-card rounded-2xl p-lg">
              <div className="flex items-center gap-md mb-xl">
                <span className="material-symbols-outlined text-primary">account_balance_wallet</span>
                <h3 className="text-headline-md font-semibold">Estadísticas</h3>
              </div>
              <div className="flex flex-col items-center text-center space-y-md">
                <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary">{user?.payment_methods_count ?? 0}</span>
                </div>
                <div>
                  <p className="text-on-surface font-semibold">Métodos de pago registrados</p>
                  <p className="text-on-surface-variant text-label-md mt-xs">Todos cifrados con AES-128</p>
                </div>
              </div>
            </section>

            <section className="glass-card rounded-2xl p-lg bg-primary-container/10 border-primary/20">
              <div className="flex flex-col items-center text-center space-y-md">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
                  <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                    security
                  </span>
                </div>
                <div>
                  <h4 className="text-headline-md font-semibold text-primary-fixed-dim">Seguridad activa</h4>
                  <p className="text-label-sm text-outline-variant mt-xs px-lg">
                    Tus datos están protegidos con cifrado Fernet y tokens JWT con lista negra.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  )
}
