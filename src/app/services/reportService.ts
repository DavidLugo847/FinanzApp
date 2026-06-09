import databaseService from "./databaseService";
import {
  format,
  subDays,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from "date-fns";

class ReportService {
  async getTotalIncome(startDate?: string, endDate?: string): Promise<number> {
    let sql =
      "SELECT SUM(monto) as total FROM movimientos WHERE tipo = 'income'";
    const values: any[] = [];

    if (startDate && endDate) {
      sql += " AND fecha BETWEEN ? AND ?";
      values.push(startDate, endDate);
    }

    const result = await databaseService.executeQuery(sql, values);
    return (result?.values?.[0]?.total as number) || 0;
  }

  async getTotalExpenses(
    startDate?: string,
    endDate?: string,
  ): Promise<number> {
    let sql =
      "SELECT SUM(monto) as total FROM movimientos WHERE tipo = 'expense'";
    const values: any[] = [];

    if (startDate && endDate) {
      sql += " AND fecha BETWEEN ? AND ?";
      values.push(startDate, endDate);
    }

    const result = await databaseService.executeQuery(sql, values);
    return (result?.values?.[0]?.total as number) || 0;
  }

  async getBalance(startDate?: string, endDate?: string): Promise<number> {
    const ingresos = await this.getTotalIncome(startDate, endDate);
    const gastos = await this.getTotalExpenses(startDate, endDate);
    return ingresos - gastos;
  }

  async getExpensesByCategory(
    startDate?: string,
    endDate?: string,
  ): Promise<{ categoria: string; total: number }[]> {
    let sql = `
      SELECT categoria, SUM(monto) as total 
      FROM movimientos 
      WHERE tipo = 'expense'
    `;
    const values: any[] = [];

    if (startDate && endDate) {
      sql += " AND fecha BETWEEN ? AND ?";
      values.push(startDate, endDate);
    }

    sql += " GROUP BY categoria ORDER BY total DESC";

    const result = await databaseService.executeQuery(sql, values);
    return (result?.values as { categoria: string; total: number }[]) || [];
  }

  async getMonthlySummary(month: string): Promise<{
    ingresos: number;
    gastos: number;
    balance: number;
    gastosPorCategoria: { categoria: string; total: number }[];
    promedioDiario: number;
    mejorDia: {
      fecha: string;
      ingresos: number;
      gastos: number;
      balance: number;
    } | null;
    peorDia: {
      fecha: string;
      ingresos: number;
      gastos: number;
      balance: number;
    } | null;
  }> {
    const [year, monthNum] = month.split("-");
    const startDate = `${year}-${monthNum}-01`;
    const lastDay = new Date(parseInt(year), parseInt(monthNum), 0).getDate();
    const endDate = `${year}-${monthNum}-${lastDay}`;

    const [ingresos, gastos, gastosPorCategoria] = await Promise.all([
      this.getTotalIncome(startDate, endDate),
      this.getTotalExpenses(startDate, endDate),
      this.getExpensesByCategory(startDate, endDate),
    ]);

    const diasEnMes = lastDay;
    const promedioDiario = gastos / diasEnMes;

    const balanceDiario = await this.getDailyBalanceDetailed(
      startDate,
      endDate,
    );

    const mejorDia =
      balanceDiario.length > 0
        ? balanceDiario.reduce(
            (max, day) => (day.ingresos > max.ingresos ? day : max),
            balanceDiario[0],
          )
        : null;

    const peorDia =
      balanceDiario.length > 0
        ? balanceDiario.reduce(
            (max, day) => (day.gastos > max.gastos ? day : max),
            balanceDiario[0],
          )
        : null;

    return {
      ingresos,
      gastos,
      balance: ingresos - gastos,
      gastosPorCategoria,
      promedioDiario,
      mejorDia,
      peorDia,
    };
  }

  async getWeeklyReport(startDate: Date): Promise<any> {
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const startStr = startDate.toISOString().split("T")[0];
    const endStr = endDate.toISOString().split("T")[0];

    const [ingresos, gastos, gastosPorCategoria, dailyBreakdown] =
      await Promise.all([
        this.getTotalIncome(startStr, endStr),
        this.getTotalExpenses(startStr, endStr),
        this.getExpensesByCategory(startStr, endStr),
        this.getDailyBreakdown(startStr, endStr),
      ]);

    return {
      ingresos,
      gastos,
      balance: ingresos - gastos,
      gastosPorCategoria,
      dailyBreakdown,
      periodo: `${format(startDate, "dd/MM")} - ${format(endDate, "dd/MM/yyyy")}`,
    };
  }

  private async getDailyBalanceDetailed(
    startDate: string,
    endDate: string,
  ): Promise<
    { fecha: string; ingresos: number; gastos: number; balance: number }[]
  > {
    const sql = `
      SELECT fecha, 
        SUM(CASE WHEN tipo = 'income' THEN monto ELSE 0 END) as ingresos,
        SUM(CASE WHEN tipo = 'expense' THEN monto ELSE 0 END) as gastos
      FROM movimientos 
      WHERE fecha BETWEEN ? AND ?
      GROUP BY fecha
      ORDER BY fecha
    `;

    const result = await databaseService.executeQuery(sql, [
      startDate,
      endDate,
    ]);

    if (result?.values) {
      return result.values.map((day: any) => ({
        fecha: day.fecha,
        ingresos: day.ingresos || 0,
        gastos: day.gastos || 0,
        balance: (day.ingresos || 0) - (day.gastos || 0),
      }));
    }
    return [];
  }

  private async getDailyBreakdown(
    startDate: string,
    endDate: string,
  ): Promise<{ fecha: string; ingresos: number; gastos: number }[]> {
    const sql = `
      SELECT fecha, 
        SUM(CASE WHEN tipo = 'income' THEN monto ELSE 0 END) as ingresos,
        SUM(CASE WHEN tipo = 'expense' THEN monto ELSE 0 END) as gastos
      FROM movimientos 
      WHERE fecha BETWEEN ? AND ?
      GROUP BY fecha
      ORDER BY fecha
    `;

    const result = await databaseService.executeQuery(sql, [
      startDate,
      endDate,
    ]);
    return (
      (result?.values as {
        fecha: string;
        ingresos: number;
        gastos: number;
      }[]) || []
    );
  }

  async getYearlySummary(year: number): Promise<{
    meses: { mes: string; ingresos: number; gastos: number; balance: number }[];
    totalIngresos: number;
    totalGastos: number;
    balanceAnual: number;
  }> {
    const meses = [];
    let totalIngresos = 0;
    let totalGastos = 0;

    for (let i = 1; i <= 12; i++) {
      const mes = i.toString().padStart(2, "0");
      const startDate = `${year}-${mes}-01`;
      const lastDay = new Date(year, i, 0).getDate();
      const endDate = `${year}-${mes}-${lastDay}`;

      const ingresos = await this.getTotalIncome(startDate, endDate);
      const gastos = await this.getTotalExpenses(startDate, endDate);

      totalIngresos += ingresos;
      totalGastos += gastos;

      meses.push({
        mes: format(new Date(year, i - 1, 1), "MMMM"),
        ingresos,
        gastos,
        balance: ingresos - gastos,
      });
    }

    return {
      meses,
      totalIngresos,
      totalGastos,
      balanceAnual: totalIngresos - totalGastos,
    };
  }
}

export default new ReportService();
