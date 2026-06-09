import { useState, useEffect } from "react";
import reportService from "../services/reportService";

export const useReports = (period?: "weekly" | "monthly", date?: Date) => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async () => {
    setLoading(true);
    let data;

    if (period === "monthly" && date) {
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      data = await reportService.getMonthlySummary(month);
    } else if (period === "weekly" && date) {
      const startDate = new Date(date);
      startDate.setDate(date.getDate() - date.getDay());
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);

      const ingresos = await reportService.getTotalIncome(
        startDate.toISOString().split("T")[0],
        endDate.toISOString().split("T")[0],
      );
      const gastos = await reportService.getTotalExpenses(
        startDate.toISOString().split("T")[0],
        endDate.toISOString().split("T")[0],
      );
      const gastosPorCategoria = await reportService.getExpensesByCategory(
        startDate.toISOString().split("T")[0],
        endDate.toISOString().split("T")[0],
      );

      data = {
        ingresos,
        gastos,
        balance: ingresos - gastos,
        gastosPorCategoria,
      };
    } else {
      const [ingresos, gastos, gastosPorCategoria] = await Promise.all([
        reportService.getTotalIncome(),
        reportService.getTotalExpenses(),
        reportService.getExpensesByCategory(),
      ]);
      data = {
        ingresos,
        gastos,
        balance: ingresos - gastos,
        gastosPorCategoria,
      };
    }

    setSummary(data);
    setLoading(false);
  };

  useEffect(() => {
    loadReport();
  }, [period, date]);

  return { summary, loading, refreshReport: loadReport };
};
