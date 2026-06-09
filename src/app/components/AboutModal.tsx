import {
  X,
  Mail,
  Code2,
  Award,
  Sparkles,
  TrendingUp,
  ExternalLink,
} from "lucide-react";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card-bg rounded-2xl max-w-md w-full max-h-[85vh] overflow-hidden border border-theme shadow-xl">
        <div className="p-4 border-b border-theme flex items-center justify-between bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
          <h3 className="text-xl font-semibold text-theme-primary">
            Acerca de FinanzApp
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover-theme rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-theme-muted" />
          </button>
        </div>

        <div className="p-6 overflow-auto max-h-[70vh]">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-12 h-12 text-white" />
            </div>
          </div>

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-theme-primary">FinanzApp</h2>
            <p className="text-sm text-theme-secondary mt-1">
              Versión 1.0.0 | Junio 2026
            </p>
            <p className="text-xs text-theme-muted mt-1">Build 20260609</p>
          </div>

          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
            <p className="text-theme-primary text-center text-sm">
              Una aplicación completa para la gestión de finanzas personales.
              Controla tus ingresos, gastos y alcanza tus metas financieras de
              manera fácil y segura.
            </p>
          </div>

          <div className="mb-6">
            <h4 className="font-semibold text-theme-primary mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-green-600" />
              Características principales
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm text-theme-secondary">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Ingresos y Gastos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Reportes detallados</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Límites por categoría</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Gráficos interactivos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Modo oscuro</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Exportar reportes</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Alertas personalizadas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <span>Multiplataforma</span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-semibold text-theme-primary mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-green-600" />
              Equipo de desarrollo
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 card-bg rounded-xl border border-theme">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-base">DR</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-theme-primary">
                    Edinson David Barrera Lugo
                  </p>
                  <p className="text-xs text-theme-secondary">
                    Desarrollador Full Stack
                  </p>
                  <p className="text-xs text-theme-muted mt-0.5">
                    React · TypeScript · SQLite
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 card-bg rounded-xl border border-theme">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-base">NC</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-theme-primary">
                    Nombre del Compañero
                  </p>
                  <p className="text-xs text-theme-secondary">
                    Diseñador UI/UX · Desarrollador
                  </p>
                  <p className="text-xs text-theme-muted mt-0.5">
                    Diseño · Tailwind · Testing
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
            <h4 className="font-semibold text-theme-primary mb-3 flex items-center gap-2">
              <Mail className="w-4 h-4 text-green-600" />
              Contacto y soporte
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-theme-secondary">
                <Mail className="w-4 h-4" />
                <span>finanzapp@email.com</span>
              </div>
              <div className="flex items-center gap-2 text-theme-secondary">
                <Code2 className="w-4 h-4" />
                <span>github.com/finanzapp</span>
              </div>
              <div className="flex items-center gap-2 text-theme-secondary">
                <ExternalLink className="w-4 h-4" />
                <span>www.finanzapp.com</span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-semibold text-theme-primary mb-3 text-sm">
              Tecnologías utilizadas
            </h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                React 18
              </span>
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                TypeScript
              </span>
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                Tailwind CSS
              </span>
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                SQLite
              </span>
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                Capacitor
              </span>
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                Recharts
              </span>
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                Lucide Icons
              </span>
            </div>
          </div>

          <div className="mb-4">
            <h4 className="font-semibold text-theme-primary mb-2 text-sm">
              Historial de versiones
            </h4>
            <div className="space-y-2 text-xs text-theme-secondary">
              <div className="flex justify-between">
                <span>v1.0.0</span>
                <span className="text-theme-muted">
                  Lanzamiento inicial - Junio 2026
                </span>
              </div>
            </div>
          </div>

          <div className="text-center pt-4 border-t border-theme">
            <p className="text-xs text-theme-muted">
              © 2026 FinanzApp - Todos los derechos reservados
            </p>
            <p className="text-xs text-theme-muted mt-1.5">
              Hecho para ayudarte a gestionar tus finanzas
            </p>
            <p className="text-xs text-theme-muted mt-1">
              Politécnico Gran Colombiano
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
