import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Layout from '../components/Layout'
import PaymentCard from '../components/PaymentCard'
import { useAuth } from '../contexts/AuthContext'
import { listPaymentMethods, deletePaymentMethod, deactivatePaymentMethod, reactivatePaymentMethod } from '../api/payments'

const TYPES = [
  { value: '', label: 'Todos' },
  { value: 'CARD', label: 'Tarjeta' },
  { value: 'BANK_ACCOUNT', label: 'Cuenta' },
  { value: 'CLABE', label: 'CLABE' },
  { value: 'OTHER', label: 'Otro' },
]

export default function PaymentList() {
  const { user } = useAuth()
  const [data, setData] = useState({ results: [], count: 0 })
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ type: '', status: '', search: '', page: 1 })
  const [confirmDelete, setConfirmDelete] = useState(null)

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filters.type)   params.type   = filters.type
      if (filters.status) params.status = filters.status
      if (filters.search) params.search = filters.search
      if (filters.page > 1) params.page = filters.page
      const { data: res } = await listPaymentMethods(params)
      setData(res)
    } catch { toast.error('Error al cargar los métodos de pago.') }
    finally  { setLoading(false) }
  }, [filters])

  useEffect(() => { fetchPayments() }, [fetchPayments])

  const handleDelete = async (id) => {
    try {
      await deletePaymentMethod(id)
      toast.success('Método de pago eliminado.')
      setConfirmDelete(null)
      fetchPayments()
    } catch { toast.error('No se pudo eliminar.') }
  }

  const handleDeactivate = async (id) => {
    try {
      await deactivatePaymentMethod(id)
      toast.success('Método desactivado.')
      fetchPayments()
    } catch (err) { toast.error(err.response?.data?.detail || 'Error al desactivar.') }
  }

  const handleReactivate = async (id) => {
    try {
      await reactivatePaymentMethod(id)
      toast.success('Método reactivado.')
      fetchPayments()
    } catch (err) { toast.error(err.response?.data?.detail || 'Error al reactivar.') }
  }

  const totalPages = Math.ceil(data.count / 10)

  return (
    <Layout>
      <div className="px-margin-mobile md:px-margin-desktop py-lg max-w-7xl mx-auto">
        {/* Hero */}
        <section className="mb-2xl flex flex-col md:flex-row md:items-end justify-between gap-lg">
          <div>
            <h2 className="text-headline-lg font-bold">
              Hola, {user?.first_name} 
            </h2>
            <p className="text-on-surface-variant text-body-md mt-xs">
              Administra tus métodos de pago de forma segura.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end">
            <span className="text-label-sm text-on-surface-variant uppercase tracking-wider">
              Métodos registrados
            </span>
            <span className="text-display-lg font-bold text-primary">{data.count}</span>
          </div>
        </section>

        {/* Filters */}
        <div className="glass-card rounded-2xl p-md mb-lg flex flex-wrap items-center gap-md">
          <div className="relative flex-1 min-w-[200px]">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
            <input
              type="search"
              placeholder="Buscar por alias o institución…"
              className="input pl-10 w-full"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            />
          </div>
          <div className="flex gap-xs flex-wrap">
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setFilters((f) => ({ ...f, type: t.value, page: 1 }))}
                className={`px-md py-xs rounded-full text-label-sm font-medium transition-all ${
                  filters.type === t.value
                    ? 'bg-primary/20 text-primary-fixed-dim border border-primary/30'
                    : 'bg-surface-container-highest text-on-surface-variant hover:bg-primary/10 hover:text-primary border border-transparent'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <select
            className="input w-auto"
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}
          >
            <option value="">Todos los estados</option>
            <option value="ACTIVE">Activo</option>
            <option value="INACTIVE">Inactivo</option>
          </select>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : data.results.length === 0 ? (
          <div className="glass-card rounded-2xl p-2xl text-center">
            <span className="material-symbols-outlined text-6xl text-outline mb-md block" style={{ fontVariationSettings: "'FILL' 1" }}>
              account_balance_wallet
            </span>
            <p className="text-headline-md text-on-surface-variant font-medium">Sin métodos de pago</p>
            <p className="text-body-md text-outline mt-xs mb-xl">Agrega tu primera tarjeta o cuenta bancaria</p>
            <Link to="/payments/new" className="btn-primary">
              <span className="material-symbols-outlined mr-xs">add</span>
              Agregar método de pago
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-lg">
            {data.results.map((pm) => (
              <PaymentCard
                key={pm.id}
                pm={pm}
                onDelete={(id) => setConfirmDelete(id)}
                onDeactivate={handleDeactivate}
                onReactivate={handleReactivate}
              />
            ))}
            {/* Add new card */}
            <Link
              to="/payments/new"
              className="glass-card rounded-2xl border-dashed border-2 border-outline/20 p-lg flex flex-col items-center justify-center gap-sm group cursor-pointer hover:border-primary/50 transition-all min-h-[170px]"
            >
              <span className="material-symbols-outlined text-5xl text-outline/50 group-hover:text-primary transition-colors">add_circle</span>
              <p className="text-label-md text-on-surface-variant group-hover:text-on-surface transition-colors">Agregar método</p>
            </Link>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-sm mt-xl">
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              className="btn-secondary px-md py-sm text-label-md"
            >
              ← Anterior
            </button>
            <span className="flex items-center text-label-md text-on-surface-variant px-md">
              {filters.page} / {totalPages}
            </span>
            <button
              disabled={filters.page >= totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              className="btn-secondary px-md py-sm text-label-md"
            >
              Siguiente →
            </button>
          </div>
        )}
      </div>

      {/* Delete modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-xl flex items-center justify-center z-50 p-md">
          <div className="glass-panel rounded-2xl p-lg max-w-sm w-full border border-outline-variant/30">
            <div className="flex items-center gap-md mb-md">
              <div className="w-12 h-12 rounded-full bg-error-container/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-error">delete</span>
              </div>
              <h3 className="text-headline-md font-semibold">Eliminar método</h3>
            </div>
            <p className="text-on-surface-variant text-body-md mb-lg">
              Esta acción eliminará el método de pago. El registro se conserva en base de datos como soft delete.
            </p>
            <div className="flex gap-md">
              <button onClick={() => handleDelete(confirmDelete)} className="btn-danger flex-1">
                Sí, eliminar
              </button>
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
