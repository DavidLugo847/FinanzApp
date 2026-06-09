import {
  Plus,
  TrendingUp,
  TrendingDown,
  Coffee,
  ShoppingBag,
  Home as HomeIcon,
  FileText,
  PieChart,
  Settings,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTransactions } from "../hooks/useTransactions";
import reportService from "../services/reportService";
import authService from "../services/authService";
import { Transaction } from "../models/Transactions";

export default function DashboardScreen() {
  const navigate = useNavigate();
  const { transactions, loading } = useTransactions();
  const [balance, setBalance] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>(
    [],
  );
  const [userName, setUserName] = useState("Usuario");

  useEffect(() => {
    loadSummary();
    loadUserInfo();
  }, [transactions]);

  const loadUserInfo = () => {
    const user = authService.getCurrentUser();
    if (user && user.nombre) {
      const firstName = user.nombre.split(" ")[0];
      setUserName(firstName);
    }
  };

  const loadSummary = async () => {
    const [income, expenses, balanceTotal] = await Promise.all([
      reportService.getTotalIncome(),
      reportService.getTotalExpenses(),
      reportService.getBalance(),
    ]);

    setTotalIncome(income);
    setTotalExpenses(expenses);
    setBalance(balanceTotal);
    setRecentTransactions(transactions?.slice(0, 5));
  };

  const getCategoryIcon = (categoria: string) => {
    const icons: { [key: string]: any } = {
      Alimentación: Coffee,
      Comida: Coffee,
      Compras: ShoppingBag,
      Vivienda: HomeIcon,
    };
    return icons[categoria] || TrendingUp;
  };

  return (
    <div className="h-full flex flex-col screen-bg">
      <div className="h-6 status-bar-bg" />

      <div className="px-6 py-6 header-bg border-b border-theme">
        <h2 className="text-sm text-theme-secondary">Hola,</h2>
        <h1 className="text-2xl font-bold text-theme-primary">{userName}</h1>
      </div>

      <div className="flex-1 overflow-auto px-6 py-6">
        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 mb-6 shadow-lg">
          <p className="text-green-100 text-sm mb-1">Balance actual</p>
          <h2 className="text-4xl font-bold text-white mb-4">
            ${balance.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
          </h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-300 rounded-full"></div>
            <p className="text-green-100 text-xs">Actualizado al día</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="card-bg rounded-xl p-4 shadow-sm border border-theme">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-theme-secondary mb-1">Ingresos</p>
            <p className="text-xl font-bold text-theme-primary">
              $
              {totalIncome.toLocaleString("es-MX", {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>

          <div className="card-bg rounded-xl p-4 shadow-sm border border-theme">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-red-600" />
              </div>
            </div>
            <p className="text-xs text-theme-secondary mb-1">Gastos</p>
            <p className="text-xl font-bold text-theme-primary">
              $
              {totalExpenses.toLocaleString("es-MX", {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-theme-primary mb-3">
            Acciones rápidas
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate("/add-transaction?type=expense")}
              className="flex items-center justify-center gap-2 py-3 card-bg border-2 border-red-600 text-red-600 rounded-xl font-medium shadow-sm hover:opacity-90 transition-opacity"
            >
              <Plus className="w-5 h-5" />
              Agregar Gasto
            </button>
            <button
              onClick={() => navigate("/add-transaction?type=income")}
              className="flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl font-medium shadow-sm hover:bg-green-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Agregar Ingreso
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-theme-primary">
              Transacciones recientes
            </h3>
            <button
              onClick={() => navigate("/transactions")}
              className="text-xs text-green-600 hover:text-green-700"
            >
              Ver todas
            </button>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
              </div>
            ) : recentTransactions.length === 0 ? (
              <div className="card-bg rounded-xl p-8 text-center shadow-sm border border-theme">
                <p className="text-theme-secondary">
                  No hay transacciones recientes
                </p>
                <button
                  onClick={() => navigate("/add-transaction")}
                  className="mt-3 text-green-600 text-sm font-medium"
                >
                  Agregar tu primera transacción
                </button>
              </div>
            ) : (
              recentTransactions.map((transaction: any) => {
                const Icon = getCategoryIcon(transaction.categoria);
                return (
                  <div
                    key={transaction.id}
                    className="card-bg rounded-xl p-4 flex items-center shadow-sm border border-theme"
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        transaction.tipo === "income"
                          ? "bg-green-100 dark:bg-green-900"
                          : "bg-red-100 dark:bg-red-900"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 ${
                          transaction.tipo === "income"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      />
                    </div>
                    <div className="flex-1 ml-3">
                      <p className="font-medium text-theme-primary text-sm">
                        {transaction.categoria}
                      </p>
                      <p className="text-xs text-theme-secondary">
                        {transaction.descripcion}
                      </p>
                      <p className="text-xs text-theme-muted mt-1">
                        {new Date(transaction.fecha).toLocaleDateString()}
                      </p>
                    </div>
                    <p
                      className={`font-bold text-sm ${
                        transaction.tipo === "income"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {transaction.tipo === "income" ? "+" : "-"}$
                      {Math.abs(transaction.monto).toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="nav-bg border-t border-theme px-6 py-3 flex items-center justify-around">
        <button className="flex flex-col items-center gap-1 text-green-600">
          <HomeIcon className="w-6 h-6" />
          <span className="text-xs font-medium">Inicio</span>
        </button>
        <button
          onClick={() => navigate("/transactions")}
          className="flex flex-col items-center gap-1 text-theme-muted"
        >
          <FileText className="w-6 h-6" />
          <span className="text-xs">Transacciones</span>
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
