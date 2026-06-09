import { ArrowLeft, ChevronDown, Calendar, X, Check } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import transactionService from "../services/transactionService";
import { TransactionType, CATEGORIAS } from "../models/Transactions";

export default function AddTransactionScreen() {
  const navigate = useNavigate();
  const [tipo, setTipo] = useState<TransactionType>("expense");
  const [categoria, setCategoria] = useState("");
  const [monto, setMonto] = useState("");
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [descripcion, setDescripcion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const categorias = CATEGORIAS[tipo];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoria) {
      setError("Por favor selecciona una categoría");
      return;
    }
    if (!monto || parseFloat(monto) <= 0) {
      setError("Por favor ingresa un monto válido");
      return;
    }
    if (!fecha) {
      setError("Por favor selecciona una fecha");
      return;
    }

    setLoading(true);
    setError("");

    const result = await transactionService.createTransaction({
      tipo,
      categoria,
      monto: parseFloat(monto),
      descripcion: descripcion || "",
      fecha,
    });

    setLoading(false);

    if (result.success) {
      setSuccess(result.message);

      setTimeout(() => {
        setSuccess("");

        navigate("/");
      }, 1500);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="h-full flex flex-col card-bg">
      <div className="h-6 status-bar-bg" />

      <div className="px-6 py-4 flex items-center border-b border-theme">
        <button
          onClick={() => navigate("/")}
          className="p-2 -ml-2 hover-theme rounded-full"
        >
          <ArrowLeft className="w-6 h-6 text-theme-primary" />
        </button>
        <h1 className="flex-1 text-center text-xl font-semibold text-theme-primary pr-10">
          Agregar Transacción
        </h1>
      </div>

      <div className="flex-1 px-6 py-6 overflow-auto">
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <Check className="w-5 h-5 text-green-600" />
            <p className="text-green-600 text-sm">{success}</p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <X className="w-5 h-5 text-red-600" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <p className="text-sm font-medium text-theme-primary mb-3">
              Tipo de transacción
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setTipo("expense");
                  setCategoria("");
                }}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  tipo === "expense"
                    ? "bg-red-50 text-red-600 border-2 border-red-600"
                    : "bg-gray-100 dark:bg-gray-700 text-theme-secondary border-2 border-transparent"
                }`}
              >
                Gasto
              </button>
              <button
                type="button"
                onClick={() => {
                  setTipo("income");
                  setCategoria("");
                }}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  tipo === "income"
                    ? "bg-green-50 text-green-600 border-2 border-green-600"
                    : "bg-gray-100 dark:bg-gray-700 text-theme-secondary border-2 border-transparent"
                }`}
              >
                Ingreso
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-theme-primary mb-2">
              Categoría
            </label>
            <div className="relative">
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full px-4 py-3 pr-10 input-bg border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-theme-primary mb-2">
              Monto
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-2xl font-bold text-theme-primary">
                $
              </span>
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full pl-10 pr-4 py-4 input-bg border rounded-lg text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-theme-primary"
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-theme-primary mb-2">
              Fecha
            </label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full pl-12 pr-4 py-3 input-bg border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-theme-primary"
                required
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-theme-primary mb-2">
              Descripción (opcional)
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Agregar notas..."
              rows={4}
              className="w-full px-4 py-3 input-bg border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-theme-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors disabled:bg-green-400 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Guardando...</span>
              </div>
            ) : (
              "Guardar Transacción"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
