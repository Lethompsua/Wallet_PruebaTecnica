import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary-container/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 glass-card rounded-2xl p-2xl max-w-md w-full flex flex-col items-center gap-lg">
        <div className="w-20 h-20 rounded-2xl bg-primary-container/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-5xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
            search_off
          </span>
        </div>
        <div>
          <p className="text-display-lg font-bold text-primary">404</p>
          <h1 className="text-headline-lg font-semibold text-on-surface mt-xs">Página no encontrada</h1>
          <p className="text-on-surface-variant text-body-md mt-sm">La ruta que buscas no existe o fue movida.</p>
        </div>
        <Link to="/payments" className="btn-primary w-full">
          <span className="material-symbols-outlined mr-xs text-sm">arrow_back</span>
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
