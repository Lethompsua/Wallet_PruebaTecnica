import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Layout from '../components/Layout'
import { getPaymentMethod, deletePaymentMethod, deactivatePaymentMethod, reactivatePaymentMethod } from '../api/payments'

const TYPE_ICONS = { CARD: 'credit_card', BANK_ACCOUNT: 'account_balance', CLABE: 'key', OTHER: 'payments' }

const Field = ({ icon, label, value, mono }) => (
  <div className="flex items-start gap-md p-md bg-surface-container-lowest/30 border border-outline-variant/30 rounded-xl">
    <span className="material-symbols-outlined text-primary text-sm mt-0.5">{icon}</span>
    <div>
      <p className="text-label-sm text-outline">{label}</p>
      <p className={`text-body-md text-on-surface mt-xs ${mono ? 'font-mono tracking-widest' : ''}`}>{value || '—'}</p>
    </div>
  </div>
)

export default function PaymentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [pm, setPm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    getPaymentMethod(id)
      .then(({ data }) => setPm(data))
      .catch(() => { toast.error('Método de pago no encontrado.'); navigate('/payments') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  const handleDelete = async () => {
    try { await deletePaymentMethod(id); toast.success('Eliminado.'); navigate('/payments') }
    catch { toast.error('No se pudo eliminar.') }
  }

  const handleDeactivate = async () => {
    try { const { data } = await deactivatePaymentMethod(id); setPm(data); toast.success('Desactivado.') }
    catch (err) { toast.error(err.response?.data?.detail || 'Error.') }
  }

  const handleReactivate = async () => {
    try { const { data } = await reactivatePaymentMethod(id); setPm(data); toast.success('Reactivado.') }
    catch (err) { toast.error(err.response?.data?.detail || 'Error.') }
  }

  if (loading) return (
    <Layout>
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="px-margin-mobile md:px-margin-desktop py-lg max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-sm mb-lg text-label-md text-on-surface-variant">
          <Link to="/payments" className="hover:text-primary transition-colors">Métodos de pago</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-on-surface">{pm?.alias}</span>
        </div>

        <div className="max-w-lg">
          {/* Header card */}
          <div className="glass-card rounded-2xl p-lg mb-lg relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50 pointer-events-none" />
            <div className="relative z-10 flex items-start justify-between mb-lg">
              <div>
                <p className="text-label-sm text-on-surface-variant">{pm?.type_display}</p>
                <h1 className="text-headline-lg font-bold text-primary-fixed-dim mt-xs">{pm?.alias}</h1>
                <p className="text-on-surface-variant">{pm?.institution}</p>
              </div>
              <div className="flex flex-col items-end gap-sm">
                <span
                  className="material-symbols-outlined text-primary text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {TYPE_ICONS[pm?.type] || 'payments'}
                </span>
                <span className={pm?.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}>
                  {pm?.status_display}
                </span>
              </div>
            </div>
            <div className="relative z-10">
              <p className="font-mono text-headline-md tracking-[0.2em] text-on-surface">
                •••• •••• •••• {pm?.identifier_last4}
              </p>
              <p className="text-label-sm text-on-surface-variant mt-sm">{pm?.currency}</p>
            </div>
          </div>

          {/* Fields */}
          <div className="glass-card rounded-2xl p-lg mb-lg">
            <h3 className="text-headline-md font-semibold mb-lg flex items-center gap-md">
              <span className="material-symbols-outlined text-primary">info</span>
              Detalles
            </h3>
            <div className="space-y-sm">
              <Field icon="tag"          label="Identificador"      value={`•••• •••• •••• ${pm?.identifier_last4}`} mono />
              <Field icon="apartment"    label="Institución"        value={pm?.institution} />
              <Field icon="currency_exchange" label="Moneda"        value={pm?.currency} />
              <Field icon="event"        label="Registrado"         value={pm?.created_at ? new Date(pm.created_at).toLocaleDateString('es-MX', { dateStyle: 'long' }) : '—'} />
              <Field icon="update"       label="Última actualización" value={pm?.updated_at ? new Date(pm.updated_at).toLocaleDateString('es-MX', { dateStyle: 'long' }) : '—'} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-md">
            <Link to={`/payments/${id}/edit`} className="btn-primary">
              <span className="material-symbols-outlined mr-xs text-sm">edit</span>
              Editar
            </Link>
            {pm?.status === 'ACTIVE' ? (
              <button onClick={handleDeactivate} className="btn-secondary text-tertiary border-tertiary-container/30 hover:bg-tertiary-container/20">
                <span className="material-symbols-outlined mr-xs text-sm">pause_circle</span>
                Desactivar
              </button>
            ) : (
              <button onClick={handleReactivate} className="btn-secondary text-primary border-primary/30 hover:bg-primary/10">
                <span className="material-symbols-outlined mr-xs text-sm">play_circle</span>
                Reactivar
              </button>
            )}
            <button onClick={() => setShowConfirm(true)} className="btn-danger ml-auto">
              <span className="material-symbols-outlined mr-xs text-sm">delete</span>
              Eliminar
            </button>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-xl flex items-center justify-center z-50 p-md">
          <div className="glass-panel rounded-2xl p-lg max-w-sm w-full border border-outline-variant/30">
            <div className="flex items-center gap-md mb-md">
              <div className="w-12 h-12 rounded-full bg-error-container/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-error">delete</span>
              </div>
              <div>
                <h3 className="text-headline-md font-semibold">Confirmar eliminación</h3>
                <p className="text-label-md text-on-surface-variant">{pm?.alias}</p>
              </div>
            </div>
            <p className="text-on-surface-variant text-body-md mb-lg">
              Esta acción no se puede deshacer visualmente, aunque el registro se conserva como soft delete.
            </p>
            <div className="flex gap-md">
              <button onClick={handleDelete} className="btn-danger flex-1">Eliminar</button>
              <button onClick={() => setShowConfirm(false)} className="btn-secondary flex-1">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
