import { Link } from 'react-router-dom'

const TYPE_CONFIG = {
  CARD:         { label: 'Tarjeta',         icon: 'credit_card',      gradient: 'from-primary/10 to-transparent' },
  BANK_ACCOUNT: { label: 'Cuenta Bancaria', icon: 'account_balance',  gradient: 'from-secondary-container/20 to-transparent' },
  CLABE:        { label: 'CLABE',           icon: 'key',              gradient: 'from-tertiary-container/10 to-transparent' },
  OTHER:        { label: 'Otro',            icon: 'payments',         gradient: 'from-outline-variant/20 to-transparent' },
}

const BADGE_CLASS = {
  CARD: 'badge-card', BANK_ACCOUNT: 'badge-bank', CLABE: 'badge-clabe', OTHER: 'badge-other',
}

export default function PaymentCard({ pm, onDelete, onDeactivate, onReactivate }) {
  const cfg = TYPE_CONFIG[pm.type] || TYPE_CONFIG.OTHER

  return (
    <div className="glass-card rounded-2xl p-lg flex flex-col justify-between relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300 min-h-[170px]">
      {/* Gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${cfg.gradient} opacity-60 pointer-events-none`} />

      {/* Header */}
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-label-sm text-on-surface-variant">{cfg.label}</p>
          <p className="text-body-md font-semibold text-on-surface mt-xs">{pm.alias}</p>
        </div>
        <span
          className="material-symbols-outlined text-primary text-2xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {cfg.icon}
        </span>
      </div>

      {/* Masked number */}
      <div className="relative z-10 mt-lg">
        <p className="font-mono text-headline-md tracking-[0.15em] text-on-surface">
          •••• •••• •••• {pm.identifier_last4}
        </p>
        <div className="flex items-center justify-between mt-sm">
          <p className="text-label-sm text-on-surface-variant">{pm.institution}</p>
          <div className="flex items-center gap-sm">
            <span className="text-label-sm text-on-surface-variant">{pm.currency}</span>
            <span className={pm.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}>
              {pm.status_display}
            </span>
          </div>
        </div>
      </div>

      {/* Actions — appear on hover */}
      <div className="relative z-10 flex items-center gap-xs pt-sm border-t border-outline-variant/20 mt-md opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Link to={`/payments/${pm.id}`} className="btn-ghost text-label-sm px-sm py-xs">
          <span className="material-symbols-outlined text-sm mr-xs">open_in_new</span>
          Detalle
        </Link>
        <Link to={`/payments/${pm.id}/edit`} className="btn-ghost text-label-sm px-sm py-xs">
          <span className="material-symbols-outlined text-sm mr-xs">edit</span>
          Editar
        </Link>
        {pm.status === 'ACTIVE' ? (
          <button onClick={() => onDeactivate(pm.id)} className="btn-ghost text-label-sm px-sm py-xs text-tertiary hover:bg-tertiary-container/20">
            <span className="material-symbols-outlined text-sm mr-xs">pause_circle</span>
            Desactivar
          </button>
        ) : (
          <button onClick={() => onReactivate(pm.id)} className="btn-ghost text-label-sm px-sm py-xs text-primary hover:bg-primary/10">
            <span className="material-symbols-outlined text-sm mr-xs">play_circle</span>
            Reactivar
          </button>
        )}
        <button onClick={() => onDelete(pm.id)} className="btn-ghost text-label-sm px-sm py-xs text-error hover:bg-error-container/20 ml-auto">
          <span className="material-symbols-outlined text-sm">delete</span>
        </button>
      </div>
    </div>
  )
}
