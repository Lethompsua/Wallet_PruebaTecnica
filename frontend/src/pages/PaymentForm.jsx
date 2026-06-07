import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Layout from '../components/Layout'
import { createPaymentMethod, getPaymentMethod, updatePaymentMethod } from '../api/payments'

const TYPES = [
  { value: 'CARD',         label: 'Tarjeta de crédito/débito', icon: 'credit_card' },
  { value: 'BANK_ACCOUNT', label: 'Cuenta Bancaria',           icon: 'account_balance' },
  { value: 'CLABE',        label: 'CLABE interbancaria',       icon: 'key' },
  { value: 'OTHER',        label: 'Otro',                      icon: 'payments' },
]

const HINTS = {
  CARD:         { label: 'Número de tarjeta',     placeholder: '4111 1111 1111 1111', hint: '13–19 dígitos' },
  BANK_ACCOUNT: { label: 'Número de cuenta',      placeholder: '0123456789',           hint: 'Mínimo 10 dígitos' },
  CLABE:        { label: 'CLABE interbancaria',   placeholder: '012180001112345678',   hint: 'Exactamente 18 dígitos' },
  OTHER:        { label: 'Identificador',          placeholder: 'ID del método',        hint: 'Cualquier identificador' },
}

const CURRENCIES = ['MXN', 'USD', 'EUR']

export default function PaymentForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({ type: 'CARD', alias: '', institution: '', currency: 'MXN', identifier: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(isEdit)

  useEffect(() => {
    if (!isEdit) return
    getPaymentMethod(id)
      .then(({ data }) => setForm({ type: data.type, alias: data.alias, institution: data.institution, currency: data.currency, identifier: '' }))
      .catch(() => { toast.error('No encontrado.'); navigate('/payments') })
      .finally(() => setInitialLoading(false))
  }, [id, isEdit, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target  // capture before any deferred setState
    setForm((f) => ({ ...f, [name]: value }))
    setErrors((err) => ({ ...err, [name]: '' }))
  }

  const handleIdentifierChange = (e) => {
    const raw = e.target.value
    let val
    if (form.type === 'CARD') {
      const digits = raw.replace(/\D/g, '')
      val = digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim().slice(0, 19)
    } else if (form.type === 'BANK_ACCOUNT' || form.type === 'CLABE') {
      val = raw.replace(/\D/g, '')
    } else {
      val = raw  // OTHER: accept anything
    }
    setForm((f) => ({ ...f, identifier: val }))
    setErrors((err) => ({ ...err, identifier: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isEdit) {
        const { identifier, type, ...payload } = { ...form }
        await updatePaymentMethod(id, payload)
        toast.success('Método actualizado.')
      } else {
        await createPaymentMethod({ ...form, identifier: form.identifier.replace(/\s/g, '') })
        toast.success('Método agregado.')
      }
      navigate('/payments')
    } catch (err) {
      const data = err.response?.data
      if (data) {
        const fieldErrors = {}
        Object.entries(data).forEach(([k, v]) => { fieldErrors[k] = Array.isArray(v) ? v[0] : (typeof v === 'string' ? v : JSON.stringify(v)) })
        setErrors(fieldErrors)
      } else {
        toast.error('Error al guardar.')
      }
    } finally {
      setLoading(false)
    }
  }

  const hint = HINTS[form.type] || HINTS.OTHER

  if (initialLoading) return (
    <Layout>
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="px-margin-mobile md:px-margin-desktop py-lg max-w-7xl mx-auto">
        <div className="flex items-center gap-sm mb-lg text-label-md text-on-surface-variant">
          <Link to="/payments" className="hover:text-primary transition-colors">Métodos de pago</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-on-surface">{isEdit ? 'Editar' : 'Nuevo método'}</span>
        </div>

        <div className="max-w-lg">
          <div className="glass-card rounded-2xl p-lg">
            <div className="flex items-center gap-md mb-xl">
              <div className="w-10 h-10 rounded-xl bg-primary-container/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {isEdit ? 'edit' : 'add_card'}
                </span>
              </div>
              <h1 className="text-headline-md font-semibold">
                {isEdit ? 'Editar método de pago' : 'Agregar método de pago'}
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-lg" noValidate>
              {/* Type selector — only on create */}
              {!isEdit && (
                <div>
                  <p className="label mb-sm">Tipo de método</p>
                  <div className="grid grid-cols-2 gap-sm">
                    {TYPES.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, type: t.value, identifier: '' }))}
                        className={`flex items-center gap-sm p-md rounded-xl border transition-all text-left ${
                          form.type === t.value
                            ? 'border-primary/50 bg-primary/10 text-primary-fixed-dim'
                            : 'border-outline-variant/30 bg-surface-container-lowest/30 text-on-surface-variant hover:border-outline hover:bg-surface-container-high'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm" style={form.type === t.value ? { fontVariationSettings: "'FILL' 1" } : {}}>
                          {t.icon}
                        </span>
                        <span className="text-label-md">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Identifier — only on create */}
              {!isEdit && (
                <div className="space-y-xs">
                  <label className="label">{hint.label}</label>
                  <input
                    name="identifier"
                    type="text"
                    inputMode={form.type === 'OTHER' ? 'text' : 'numeric'}
                    value={form.identifier}
                    onChange={handleIdentifierChange}
                    placeholder={hint.placeholder}
                    className={`input font-mono tracking-widest ${errors.identifier ? 'border-error/60 focus:border-error focus:ring-error/30' : ''}`}
                    autoComplete="off"
                  />
                  <p className="text-label-sm text-outline px-xs">{hint.hint}</p>
                  {errors.identifier && <p className="text-label-sm text-error px-xs">{errors.identifier}</p>}
                </div>
              )}

              {/* Alias */}
              <div className="space-y-xs">
                <label className="label">Alias</label>
                <input
                  name="alias" type="text" value={form.alias} onChange={handleChange}
                  placeholder="Ej: Mi Visa principal"
                  className={`input ${errors.alias ? 'border-error/60' : ''}`}
                />
                {errors.alias && <p className="text-label-sm text-error px-xs">{errors.alias}</p>}
              </div>

              {/* Institution */}
              <div className="space-y-xs">
                <label className="label">Institución</label>
                <input
                  name="institution" type="text" value={form.institution} onChange={handleChange}
                  placeholder="Ej: BBVA, Banamex, HSBC"
                  className={`input ${errors.institution ? 'border-error/60' : ''}`}
                />
                {errors.institution && <p className="text-label-sm text-error px-xs">{errors.institution}</p>}
              </div>

              {/* Currency */}
              <div className="space-y-xs">
                <label className="label">Moneda</label>
                <div className="flex gap-sm">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c} type="button"
                      onClick={() => setForm((f) => ({ ...f, currency: c }))}
                      className={`px-lg py-sm rounded-xl border text-label-md transition-all ${
                        form.currency === c
                          ? 'border-primary/50 bg-primary/10 text-primary-fixed-dim'
                          : 'border-outline-variant/30 text-on-surface-variant hover:border-outline'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {isEdit && (
                <div className="flex items-center gap-sm bg-surface-container-lowest/30 border border-outline-variant/30 rounded-xl p-md text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-sm text-outline">info</span>
                  El identificador no puede modificarse por seguridad.
                </div>
              )}

              <div className="flex gap-md pt-sm">
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Agregar método'}
                </button>
                <Link to="/payments" className="btn-secondary">Cancelar</Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}
