import {
  Search,
  SlidersHorizontal,
  Plus,
  Coffee,
  ShoppingBag,
  Car,
  Home as HomeIcon,
  FileText,
  PieChart,
  Settings,
  Edit2,
  Trash2,
  X,
  Filter,
  Calendar as CalendarIcon,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import transactionService from "../services/transactionService";
import settingsService from "../services/settingsService";
import { Transaction, CATEGORIAS } from "../models/Transactions";

export default function TransactionsScreen() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<
    Transaction[]
  >([]);
  const [searchText, setSearchText] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">(
    "all",
  );
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [
    searchText,
    filterType,
    filterCategory,
    startDate,
    endDate,
    transactions,
  ]);

  const loadTransactions = async () => {
    setLoading(true);
    const data = await transactionService.getTransactions();
    setTransactions(data);
    setLoading(false);
  };

  const filterTransactions = () => {
    let filtered = [...transactions];

    if (filterType !== "all") {
      filtered = filtered.filter((t) => t.tipo === filterType);
    }

    if (filterCategory) {
      filtered = filtered.filter((t) => t.categoria === filterCategory);
    }

    if (startDate) {
      filtered = filtered.filter((t) => t.fecha >= startDate);
    }

    if (endDate) {
      filtered = filtered.filter((t) => t.fecha <= endDate);
    }

    if (searchText) {
      filtered = filtered.filter(
        (t) =>
          t.descripcion.toLowerCase().includes(searchText.toLowerCase()) ||
          t.categoria.toLowerCase().includes(searchText.toLowerCase()),
      );
    }

    setFilteredTransactions(filtered);
  };

  const handleDelete = async (id: number) => {
    const result = await transactionService.deleteTransaction(id);
    if (result.success) {
      await loadTransactions();
    }
    setDeleteConfirm(null);
  };

  const clearFilters = () => {
    setFilterType("all");
    setFilterCategory("");
    setStartDate("");
    setEndDate("");
    setSearchText("");
  };

  const getCategoryIcon = (categoria: string) => {
    const icons: { [key: string]: any } = {
      Alimentación: Coffee,
      Comida: Coffee,
      Compras: ShoppingBag,
      Transporte: Car,
      Vivienda: HomeIcon,
    };
    return icons[categoria] || FileText;
  };

  const formatCurrency = (amount: number) => {
    return `$${Math.abs(amount).toLocaleString("es-MX", { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="h-full flex flex-col screen-bg">
      <div className="h-6 status-bar-bg" />

      <div className="px-6 py-4 header-bg border-b border-theme">
        <h1 className="text-2xl font-bold text-theme-primary mb-4">
          Transacciones
        </h1>

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Buscar transacciones..."
              className="w-full pl-10 pr-4 py-2 input-bg border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-lg transition-colors ${
              showFilters ||
              filterCategory ||
              startDate ||
              endDate ||
              filterType !== "all"
                ? "bg-green-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-theme-secondary hover:opacity-80"
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 p-4 screen-bg rounded-lg space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-theme-primary">
                Filtros
              </h3>
              <button
                onClick={clearFilters}
                className="text-xs text-green-600 hover:text-green-700"
              >
                Limpiar filtros
              </button>
            </div>

            <div>
              <label className="text-xs text-theme-secondary block mb-1">
                Tipo
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="w-full px-3 py-2 input-bg border rounded-lg text-sm text-theme-primary"
              >
                <option value="all">Todos</option>
                <option value="income">Ingresos</option>
                <option value="expense">Gastos</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-theme-secondary block mb-1">
                Categoría
              </label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-3 py-2 input-bg border rounded-lg text-sm text-theme-primary"
              >
                <option value="">Todas</option>
                {[...CATEGORIAS.income, ...CATEGORIAS.expense].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-theme-secondary block mb-1">
                  Desde
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 input-bg border rounded-lg text-sm text-theme-primary"
                />
              </div>
              <div>
                <label className="text-xs text-theme-secondary block mb-1">
                  Hasta
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 input-bg border rounded-lg text-sm text-theme-primary"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto px-6 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="card-bg rounded-xl p-8 text-center shadow-sm border border-theme">
            <FileText className="w-16 h-16 text-theme-muted mx-auto mb-4" />
            <p className="text-theme-secondary">
              No hay transacciones que mostrar
            </p>
            <button
              onClick={() => navigate("/add-transaction")}
              className="mt-4 inline-flex items-center gap-2 text-green-600 text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Agregar tu primera transacción
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((transaction) => {
              const Icon = getCategoryIcon(transaction.categoria);
              const isIncome = transaction.tipo === "income";

              return (
                <div
                  key={transaction.id}
                  className="card-bg rounded-xl p-4 shadow-sm border border-theme"
                >
                  <div className="flex items-center">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isIncome
                          ? "bg-green-100 dark:bg-green-900"
                          : "bg-red-100 dark:bg-red-900"
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 ${
                          isIncome ? "text-green-600" : "text-red-600"
                        }`}
                      />
                    </div>

                    <div className="flex-1 ml-4">
                      <p className="font-semibold text-theme-primary">
                        {transaction.categoria}
                      </p>
                      <p className="text-sm text-theme-secondary">
                        {transaction.descripcion || "Sin descripción"}
                      </p>
                      <p className="text-xs text-theme-muted mt-1">
                        {new Date(transaction.fecha).toLocaleDateString(
                          "es-MX",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </p>
                    </div>

                    <div className="text-right">
                      <p
                        className={`font-bold text-lg ${
                          isIncome ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(transaction.monto)}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => {
                            alert("Función de edición próximamente");
                          }}
                          className="p-1 hover-theme rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-gray-400" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(transaction.id!)}
                          className="p-1 hover-theme rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card-bg rounded-xl p-6 mx-4 max-w-sm w-full border border-theme">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-theme-primary">
                Confirmar eliminación
              </h3>
              <button onClick={() => setDeleteConfirm(null)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <p className="text-theme-secondary mb-6">
              ¿Estás seguro de que deseas eliminar esta transacción? Esta acción
              no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2 bg-gray-100 dark:bg-gray-700 text-theme-primary rounded-lg font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg font-medium"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => navigate("/add-transaction")}
        className="absolute bottom-24 right-6 w-14 h-14 bg-green-600 rounded-full shadow-lg flex items-center justify-center hover:bg-green-700 transition-colors"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      <div className="nav-bg border-t border-theme px-6 py-3 flex items-center justify-around">
        <button
          onClick={() => navigate("/")}
          className="flex flex-col items-center gap-1 text-theme-muted"
        >
          <HomeIcon className="w-6 h-6" />
          <span className="text-xs">Inicio</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-green-600">
          <FileText className="w-6 h-6" />
          <span className="text-xs font-medium">Transacciones</span>
        </button>
        <button
          onClick={() => navigate("/reports")}
          className="flex flex-col items-center gap-1 text-theme-muted"
        >
          <PieChart className="w-6 h-6" />
          <span className="text-xs">Reportes</span>
        </button>
        <button
          onClick={() => navigate("/settings")}
          className="flex flex-col items-center gap-1 text-theme-muted"
        >
          <Settings className="w-6 h-6" />
          <span className="text-xs">Ajustes</span>
        </button>
      </div>
    </div>
  );
}
