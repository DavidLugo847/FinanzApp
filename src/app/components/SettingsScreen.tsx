import {
  User,
  ChevronRight,
  DollarSign,
  Bell,
  Moon,
  Info,
  Shield,
  FileText,
  LogOut,
  Home as HomeIcon,
  FileText as FileTextIcon,
  PieChart,
  Settings,
  Edit2,
  Save,
  X,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import settingsService from "../services/settingsService";
import authService from "../services/authService";
import { CATEGORIAS } from "../models/Transactions";
import AboutModal from "../components/AboutModal";

export default function SettingsScreen() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [limits, setLimits] = useState<any[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [editingLimit, setEditingLimit] = useState<string | null>(null);
  const [newLimitValue, setNewLimitValue] = useState("");
  const [addingLimit, setAddingLimit] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  useEffect(() => {
    loadData();
    loadAlerts();
  }, []);

  const loadData = async () => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);

    const limitsData = await settingsService.getLimits();
    setLimits(limitsData);

    setDarkMode(settingsService.getDarkMode());
    setNotifications(settingsService.getNotificationsEnabled());
  };

  const loadAlerts = async () => {
    const unreadAlerts = await settingsService.getUnreadAlerts();
    setAlerts(unreadAlerts);
  };

  const handleDarkModeToggle = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    settingsService.setDarkMode(newValue);
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    settingsService.setNotificationsEnabled(newValue);
  };

  const handleEditLimit = (categoria: string, montoActual: number) => {
    setEditingLimit(categoria);
    setNewLimitValue(montoActual?.toString() || "0");
  };

  const handleSaveLimit = async (categoria: string) => {
    const newAmount = parseFloat(newLimitValue);
    if (isNaN(newAmount) || newAmount <= 0) {
      alert("Por favor ingresa un monto válido");
      return;
    }

    const result = await settingsService.saveLimit(categoria, newAmount);
    if (result.success) {
      await loadData();
    } else {
      alert(result.message);
    }
    setEditingLimit(null);
    setNewLimitValue("");
  };

  const handleAddLimit = async () => {
    if (!newCategory || !newAmount) {
      alert("Por favor completa todos los campos");
      return;
    }

    const amount = parseFloat(newAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Por favor ingresa un monto válido");
      return;
    }

    const result = await settingsService.saveLimit(newCategory, amount);
    if (result.success) {
      await loadData();
      setAddingLimit(false);
      setNewCategory("");
      setNewAmount("");
    } else {
      alert(result.message);
    }
  };

  const handleDeleteLimit = async (categoria: string) => {
    if (confirm(`¿Eliminar límite para "${categoria}"?`)) {
      await settingsService.deleteLimit(categoria);
      await loadData();
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate("/login");
  };

  const handleClearAlerts = async () => {
    await settingsService.clearAllAlerts();
    setAlerts([]);
    setShowAlerts(false);
  };

  const getUnreadAlertsCount = () => {
    return alerts.length;
  };

  const getLimitAmount = (limit: any) => {
    return limit.monto_limite || limit.montoLimite || 0;
  };

  return (
    <div className="h-full flex flex-col screen-bg">
      <div className="h-6 status-bar-bg" />

      <div className="px-6 py-4 header-bg border-b border-theme">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-theme-primary">Ajustes</h1>
          {getUnreadAlertsCount() > 0 && (
            <button
              onClick={() => setShowAlerts(true)}
              className="relative p-2 hover-theme rounded-lg"
            >
              <Bell className="w-5 h-5 text-theme-secondary" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          )}
        </div>
      </div>

      {showAlerts && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card-bg rounded-xl mx-4 max-w-md w-full max-h-[80vh] overflow-hidden border border-theme">
            <div className="p-4 border-b border-theme flex items-center justify-between">
              <h3 className="text-lg font-semibold text-theme-primary">
                Alertas
              </h3>
              <button onClick={() => setShowAlerts(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-4 overflow-auto max-h-[60vh]">
              {alerts.length === 0 ? (
                <p className="text-center text-theme-secondary py-8">
                  No hay alertas nuevas
                </p>
              ) : (
                <div className="space-y-3">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="bg-yellow-50 border border-yellow-200 rounded-lg p-3"
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-yellow-800">
                            Límite excedido: {alert.categoria}
                          </p>
                          <p className="text-xs text-yellow-700 mt-1">
                            Has gastado ${alert.gastado.toFixed(2)} de $
                            {alert.limite.toFixed(2)} límite mensual
                          </p>
                          <p className="text-xs text-yellow-600 mt-1">
                            {new Date(alert.fecha).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {alerts.length > 0 && (
              <div className="p-4 border-t border-theme">
                <button
                  onClick={handleClearAlerts}
                  className="w-full py-2 bg-gray-100 dark:bg-gray-700 text-theme-primary rounded-lg font-medium"
                >
                  Marcar todas como leídas
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto px-6 py-6">
        <div className="card-bg rounded-2xl p-6 shadow-sm mb-6 border border-theme">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-theme-primary">
                {user?.nombre || "Usuario"}
              </h3>
              <p className="text-sm text-theme-secondary">
                {user?.correo || "usuario@email.com"}
              </p>
            </div>
            <button className="p-2 hover-theme rounded-lg">
              <ChevronRight className="w-5 h-5 text-theme-muted" />
            </button>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-sm font-semibold text-theme-secondary mb-3 px-2">
            Preferencias
          </h2>

          <div className="card-bg rounded-2xl shadow-sm overflow-hidden border border-theme">
            <div className="border-b border-theme">
              <div className="px-4 py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-theme-primary">
                      Límites de gastos
                    </p>
                    <p className="text-sm text-theme-secondary">
                      Configura límites por categoría
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setAddingLimit(true)}
                  className="text-green-600 text-sm font-medium"
                >
                  + Agregar
                </button>
              </div>

              <div className="px-4 pb-4 space-y-2">
                {limits.map((limit) => (
                  <div
                    key={limit.categoria}
                    className="flex items-center justify-between py-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-theme-primary">
                        {limit.categoria}
                      </p>
                      {editingLimit === limit.categoria ? (
                        <div className="flex items-center gap-2 mt-1">
                          <input
                            type="number"
                            value={newLimitValue}
                            onChange={(e) => setNewLimitValue(e.target.value)}
                            className="w-24 px-2 py-1 text-sm input-bg border rounded text-theme-primary"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveLimit(limit.categoria)}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingLimit(null)}
                            className="p-1 text-theme-muted hover-theme rounded"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-theme-secondary">
                          $
                          {getLimitAmount(limit).toLocaleString("es-MX", {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                      )}
                    </div>
                    {editingLimit !== limit.categoria && (
                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            handleEditLimit(
                              limit.categoria,
                              getLimitAmount(limit),
                            )
                          }
                          className="p-1 hover-theme rounded"
                        >
                          <Edit2 className="w-4 h-4 text-theme-muted" />
                        </button>
                        <button
                          onClick={() => handleDeleteLimit(limit.categoria)}
                          className="p-1 hover-theme rounded"
                        >
                          <Trash2 className="w-4 h-4 text-theme-muted" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {addingLimit && (
                  <div className="mt-3 p-3 screen-bg rounded-lg border border-theme">
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2 mb-2 input-bg border rounded-lg text-sm text-theme-primary"
                    >
                      <option value="">Selecciona categoría</option>
                      {[...CATEGORIAS.income, ...CATEGORIAS.expense].map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ),
                      )}
                    </select>
                    <input
                      type="number"
                      value={newAmount}
                      onChange={(e) => setNewAmount(e.target.value)}
                      placeholder="Monto límite"
                      className="w-full px-3 py-2 mb-2 input-bg border rounded-lg text-sm text-theme-primary"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleAddLimit}
                        className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-medium"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => {
                          setAddingLimit(false);
                          setNewCategory("");
                          setNewAmount("");
                        }}
                        className="flex-1 py-2 bg-gray-200 dark:bg-gray-600 text-theme-primary rounded-lg text-sm font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 py-4 flex items-center justify-between border-b border-theme">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Bell className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-medium text-theme-primary">
                    Notificaciones
                  </p>
                  <p className="text-sm text-theme-secondary">
                    Alertas de límites de gastos
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={notifications}
                  onChange={handleNotificationsToggle}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>

            <div className="px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <Moon className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="font-medium text-theme-primary">Modo oscuro</p>
                  <p className="text-sm text-theme-secondary">
                    Tema de la aplicación
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={darkMode}
                  onChange={handleDarkModeToggle}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-sm font-semibold text-theme-secondary mb-3 px-2">
            Acerca de
          </h2>

          <div className="card-bg rounded-2xl shadow-sm overflow-hidden border border-theme">
            <button
              onClick={() => setShowAboutModal(true)}
              className="w-full px-4 py-4 flex items-center border-b border-theme hover-theme transition-colors"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Info className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1 ml-4 text-left">
                <p className="font-medium text-theme-primary">
                  Acerca de la app
                </p>
                <p className="text-sm text-theme-secondary">Versión 1.0.0</p>
              </div>
              <ChevronRight className="w-5 h-5 text-theme-muted" />
            </button>

            <button
              onClick={() => {
                alert(
                  "POLÍTICA DE PRIVACIDAD\n\n" +
                    "FinanzApp se compromete a proteger tus datos personales.\n\n" +
                    "NUESTROS PRINCIPIOS:\n" +
                    "• No compartimos tus datos con terceros\n" +
                    "• Tu información se almacena localmente en tu dispositivo\n" +
                    "• No realizamos respaldos en la nube sin tu consentimiento\n" +
                    "• Puedes exportar tus datos cuando lo desees\n\n" +
                    "DATOS QUE RECOPILAMOS:\n" +
                    "• Nombre y correo electrónico\n" +
                    "• Transacciones financieras que ingreses\n" +
                    "• Configuración de la aplicación\n\n" +
                    "SEGURIDAD:\n" +
                    "• Los datos se almacenan de forma local\n" +
                    "• No se transmiten datos a servidores externos\n\n" +
                    "TUS DERECHOS:\n" +
                    "• Acceder, modificar o eliminar tus datos\n" +
                    "• Exportar tus datos en cualquier momento\n" +
                    "• Cerrar tu cuenta y eliminar todos tus datos\n\n" +
                    "Para más información:\n" +
                    "finanzapp.privacy@email.com\n\n" +
                    "Última actualización: Junio 2024",
                );
              }}
              className="w-full px-4 py-4 flex items-center border-b border-theme hover-theme transition-colors"
            >
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1 ml-4 text-left">
                <p className="font-medium text-theme-primary">
                  Política de privacidad
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-theme-muted" />
            </button>

            <button
              onClick={() => {
                alert(
                  "TÉRMINOS Y CONDICIONES\n\n" +
                    "Al usar FinanzApp aceptas los siguientes términos:\n\n" +
                    "1. USO RESPONSABLE\n" +
                    "   • Debes proporcionar información veraz\n" +
                    "   • No debes compartir tu cuenta con terceros\n" +
                    "   • Eres responsable de la seguridad de tu cuenta\n\n" +
                    "2. LIMITACIÓN DE RESPONSABILIDAD\n" +
                    "   • La aplicación se ofrece 'tal cual' sin garantías\n" +
                    "   • No nos responsabilizamos por pérdidas financieras\n" +
                    "   • Los datos son solo para información personal\n\n" +
                    "3. PROPIEDAD INTELECTUAL\n" +
                    "   • La aplicación y su código son propiedad de FinanzApp\n" +
                    "   • No está permitida la copia o distribución no autorizada\n\n" +
                    "4. MODIFICACIONES\n" +
                    "   • Nos reservamos el derecho de actualizar la app\n" +
                    "   • Los términos pueden cambiar sin previo aviso\n\n" +
                    "5. CONTACTO\n" +
                    "   • Para dudas o reclamos: finanzapp.legal@email.com\n\n" +
                    "Al continuar usando la aplicación, aceptas estos términos.\n\n" +
                    "Última actualización: Junio 2024",
                );
              }}
              className="w-full px-4 py-4 flex items-center hover-theme transition-colors"
            >
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex-1 ml-4 text-left">
                <p className="font-medium text-theme-primary">
                  Términos de servicio
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-theme-muted" />
            </button>
          </div>
        </div>

        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full py-4 bg-red-50 text-red-600 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Cerrar Sesión
        </button>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card-bg rounded-xl p-6 mx-4 max-w-sm w-full border border-theme">
            <h3 className="text-lg font-semibold text-theme-primary mb-4">
              Cerrar sesión
            </h3>
            <p className="text-theme-secondary mb-6">
              ¿Estás seguro de que deseas cerrar sesión?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2 bg-gray-100 dark:bg-gray-700 text-theme-primary rounded-lg font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg font-medium"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}

      <AboutModal
        isOpen={showAboutModal}
        onClose={() => setShowAboutModal(false)}
      />

      <div className="nav-bg border-t border-theme px-6 py-3 flex items-center justify-around">
        <button
          onClick={() => navigate("/")}
          className="flex flex-col items-center gap-1 text-theme-muted"
        >
          <HomeIcon className="w-6 h-6" />
          <span className="text-xs">Inicio</span>
        </button>
        <button
          onClick={() => navigate("/transactions")}
          className="flex flex-col items-center gap-1 text-theme-muted"
        >
          <FileTextIcon className="w-6 h-6" />
          <span className="text-xs">Transacciones</span>
        </button>
        <button
          onClick={() => navigate("/reports")}
          className="flex flex-col items-center gap-1 text-theme-muted"
        >
          <PieChart className="w-6 h-6" />
          <span className="text-xs">Reportes</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-green-600">
          <Settings className="w-6 h-6" />
          <span className="text-xs font-medium">Ajustes</span>
        </button>
      </div>
    </div>
  );
}
