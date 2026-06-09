import {
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Home as HomeIcon,
  FileText,
  PieChart,
  Settings,
  Calendar,
  Download,
  AlertCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import reportService from "../services/reportService";

export default function ReportsScreen() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<"weekly" | "monthly" | "yearly">(
    "monthly",
  );
  const [currentDate, setCurrentDate] = useState(new Date());
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [yearlyData, setYearlyData] = useState<any>(null);

  const COLORS = [
    "#EF4444",
    "#F59E0B",
    "#8B5CF6",
    "#3B82F6",
    "#EC4899",
    "#06B6D4",
    "#84CC16",
    "#F97316",
  ];

  useEffect(() => {
    loadReport();
  }, [period, currentDate]);

  const loadReport = async () => {
    setLoading(true);
    let data;

    if (period === "monthly") {
      const month = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
      data = await reportService.getMonthlySummary(month);
    } else if (period === "weekly") {
      const startDate = new Date(currentDate);
      startDate.setDate(currentDate.getDate() - currentDate.getDay());
      data = await reportService.getWeeklyReport(startDate);
    } else if (period === "yearly") {
      data = await reportService.getYearlySummary(currentDate.getFullYear());
      setYearlyData(data);
    }

    setSummary(data);
    setLoading(false);
  };

  const changeDate = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate);
    if (period === "monthly") {
      newDate.setMonth(
        currentDate.getMonth() + (direction === "next" ? 1 : -1),
      );
    } else if (period === "weekly") {
      newDate.setDate(currentDate.getDate() + (direction === "next" ? 7 : -7));
    } else if (period === "yearly") {
      newDate.setFullYear(
        currentDate.getFullYear() + (direction === "next" ? 1 : -1),
      );
    }
    setCurrentDate(newDate);
  };

  const getDateDisplay = () => {
    if (period === "monthly") {
      return currentDate.toLocaleDateString("es-MX", {
        year: "numeric",
        month: "long",
      });
    } else if (period === "weekly") {
      const startDate = new Date(currentDate);
      startDate.setDate(currentDate.getDate() - currentDate.getDay());
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      return `${startDate.getDate()} - ${endDate.getDate()} de ${endDate.toLocaleDateString("es-MX", { month: "long", year: "numeric" })}`;
    } else if (period === "yearly") {
      return currentDate.getFullYear().toString();
    }
    return "";
  };

  const preparePieData = () => {
    if (!summary?.gastosPorCategoria) return [];
    return summary.gastosPorCategoria.map((item: any) => ({
      name: item.categoria,
      value: item.total,
    }));
  };

  const prepareBarData = () => {
    if (period === "yearly" && yearlyData) {
      return yearlyData.meses.map((mes: any) => ({
        name: mes.mes.substring(0, 3),
        Ingresos: mes.ingresos,
        Gastos: mes.gastos,
      }));
    }
    return [
      { name: "Ingresos", value: summary?.ingresos || 0 },
      { name: "Gastos", value: summary?.gastos || 0 },
    ];
  };

  const prepareLineData = () => {
    if (summary?.dailyBreakdown) {
      return summary.dailyBreakdown.map((day: any) => ({
        day: new Date(day.fecha).getDate(),
        Ingresos: day.ingresos,
        Gastos: day.gastos,
      }));
    }
    return [];
  };

  const exportReport = () => {
    const reportData = {
      periodo: getDateDisplay(),
      tipo: period,
      fecha: new Date().toISOString(),
      resumen: summary,
      ...(period === "yearly" && { datosAnuales: yearlyData }),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reporte_${period}_${currentDate.getFullYear()}_${currentDate.getMonth() + 1}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col screen-bg">
      <div className="h-6 status-bar-bg" />

      <div className="px-6 py-4 header-bg border-b border-theme">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-theme-primary">
            Reportes Financieros
          </h1>
          <button
            onClick={exportReport}
            className="p-2 hover-theme rounded-lg transition-colors"
            title="Exportar reporte"
          >
            <Download className="w-5 h-5 text-theme-secondary" />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {(["weekly", "monthly", "yearly"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                period === p
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-theme-secondary hover:opacity-80"
              }`}
            >
              {p === "weekly"
                ? "Semanal"
                : p === "monthly"
                  ? "Mensual"
                  : "Anual"}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => changeDate("prev")}
            className="p-2 hover-theme rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-theme-muted" />
            <span className="text-lg font-semibold text-theme-primary capitalize">
              {getDateDisplay()}
            </span>
          </div>
          <button
            onClick={() => changeDate("next")}
            className="p-2 hover-theme rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-theme-secondary" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : summary ? (
          <>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="card-bg rounded-xl p-4 shadow-sm border border-theme">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-theme-secondary mb-1">
                  Total Ingresos
                </p>
                <p className="text-xl font-bold text-theme-primary">
                  $
                  {summary.ingresos?.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  }) || "0.00"}
                </p>
              </div>

              <div className="card-bg rounded-xl p-4 shadow-sm border border-theme">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                    <TrendingDown className="w-4 h-4 text-red-600" />
                  </div>
                </div>
                <p className="text-xs text-theme-secondary mb-1">
                  Total Gastos
                </p>
                <p className="text-xl font-bold text-theme-primary">
                  $
                  {summary.gastos?.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  }) || "0.00"}
                </p>
              </div>
            </div>

            <div
              className={`bg-gradient-to-r p-4 rounded-xl mb-6 ${
                (summary.balance || 0) >= 0
                  ? "from-green-500 to-green-600"
                  : "from-red-500 to-red-600"
              }`}
            >
              <p className="text-white text-sm mb-1">Balance del período</p>
              <p className="text-3xl font-bold text-white">
                $
                {summary.balance?.toLocaleString("es-MX", {
                  minimumFractionDigits: 2,
                }) || "0.00"}
              </p>
              {period === "monthly" && summary.promedioDiario && (
                <p className="text-green-100 text-xs mt-2">
                  Promedio diario de gastos: $
                  {summary.promedioDiario.toFixed(2)}
                </p>
              )}
            </div>

            {summary.gastosPorCategoria &&
              summary.gastosPorCategoria.length > 0 && (
                <div className="card-bg rounded-2xl p-6 shadow-sm mb-6 border border-theme">
                  <h3 className="text-lg font-semibold text-theme-primary mb-4">
                    Gastos por Categoría
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPie>
                        <Pie
                          data={preparePieData()}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`
                          }
                          labelLine={false}
                        >
                          {preparePieData().map((entry: any, index: number) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                      </RechartsPie>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {preparePieData().map((item: any, index: number) => (
                      <div key={index} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                        <span className="text-sm text-theme-secondary">
                          {item.name}
                        </span>
                        <span className="text-sm font-semibold text-theme-primary ml-auto">
                          $
                          {item.value.toLocaleString("es-MX", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="card-bg rounded-2xl p-6 shadow-sm mb-6 border border-theme">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">
                {period === "yearly"
                  ? "Evolución Mensual"
                  : "Ingresos vs Gastos"}
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  {period === "yearly" ? (
                    <BarChart data={prepareBarData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar
                        dataKey="Ingresos"
                        fill="#10B981"
                        radius={[8, 8, 0, 0]}
                      />
                      <Bar
                        dataKey="Gastos"
                        fill="#EF4444"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  ) : (
                    <BarChart data={prepareBarData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#10B981" radius={[8, 8, 0, 0]}>
                        <Cell fill="#10B981" />
                        <Cell fill="#EF4444" />
                      </Bar>
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>

            {period === "weekly" &&
              summary.dailyBreakdown &&
              summary.dailyBreakdown.length > 0 && (
                <div className="card-bg rounded-2xl p-6 shadow-sm mb-6 border border-theme">
                  <h3 className="text-lg font-semibold text-theme-primary mb-4">
                    Evolución Diaria
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={prepareLineData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="Ingresos"
                          stroke="#10B981"
                          strokeWidth={2}
                        />
                        <Line
                          type="monotone"
                          dataKey="Gastos"
                          stroke="#EF4444"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

            {summary.balance < summary.gastos * 0.2 && summary.gastos > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-yellow-800 mb-1">
                    Consejo financiero
                  </p>
                  <p className="text-xs text-yellow-700">
                    Tus gastos están muy cerca de tus ingresos. Considera
                    revisar tus gastos en categorías como "
                    {summary.gastosPorCategoria?.[0]?.categoria}" para
                    identificar áreas de ahorro.
                  </p>
                </div>
              </div>
            )}

            {period === "monthly" && summary.mejorDia && summary.peorDia && (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 rounded-xl p-4">
                  <p className="text-xs text-green-700 mb-1">
                    Mejor día (más ingresos)
                  </p>
                  <p className="text-lg font-bold text-green-700">
                    +$
                    {summary.mejorDia.ingresos.toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    {new Date(summary.mejorDia.fecha).toLocaleDateString()}
                  </p>
                  {summary.mejorDia.gastos > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Gastos: $
                      {summary.mejorDia.gastos.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  )}
                </div>
                <div className="bg-red-50 rounded-xl p-4">
                  <p className="text-xs text-red-700 mb-1">
                    Peor día (más gastos)
                  </p>
                  <p className="text-lg font-bold text-red-700">
                    -$
                    {summary.peorDia.gastos.toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-xs text-red-600 mt-1">
                    {new Date(summary.peorDia.fecha).toLocaleDateString()}
                  </p>
                  {summary.peorDia.ingresos > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Ingresos: $
                      {summary.peorDia.ingresos.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="card-bg rounded-xl p-8 text-center shadow-sm border border-theme">
            <p className="text-theme-secondary">
              No hay datos para mostrar en este período
            </p>
          </div>
        )}
      </div>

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
          <FileText className="w-6 h-6" />
          <span className="text-xs">Transacciones</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-green-600">
          <PieChart className="w-6 h-6" />
          <span className="text-xs font-medium">Reportes</span>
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
