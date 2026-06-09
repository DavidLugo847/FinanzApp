import databaseService from "./databaseService";
import {
  Transaction,
  TransactionType,
  CATEGORIAS,
} from "../models/Transactions";
import settingsService from "./settingsService";

class TransactionService {
  async createTransaction(
    transaction: Transaction,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const sql = `
      INSERT INTO movimientos (tipo, categoria, monto, descripcion, fecha) 
      VALUES (?, ?, ?, ?, ?)
    `;
      const result = await databaseService.executeRun(sql, [
        transaction.tipo,
        transaction.categoria,
        transaction.monto,
        transaction.descripcion || "",
        transaction.fecha,
      ]);

      const insertExitoso =
        result.success === true ||
        (result.changes && result.changes.changes > 0) ||
        (result.changes &&
          typeof result.changes === "number" &&
          result.changes > 0);

      if (insertExitoso) {
        if (transaction.tipo === "expense") {
          await this.checkAndNotifyLimit(transaction);
        }
        return { success: true, message: "Transacción guardada exitosamente" };
      }
      return { success: false, message: "Error al guardar la transacción" };
    } catch (error) {
      console.error("Error al crear transacción:", error);
      return { success: false, message: "Error al guardar la transacción" };
    }
  }

  async getTransactions(filters?: {
    startDate?: string;
    endDate?: string;
    tipo?: string;
    categoria?: string;
  }): Promise<Transaction[]> {
    try {
      let sql = "SELECT * FROM movimientos";
      const conditions: string[] = [];
      const values: any[] = [];

      if (filters?.tipo) {
        conditions.push("tipo = ?");
        values.push(filters.tipo);
      }
      if (filters?.categoria) {
        conditions.push("categoria = ?");
        values.push(filters.categoria);
      }
      if (filters?.startDate) {
        conditions.push("fecha >= ?");
        values.push(filters.startDate);
      }
      if (filters?.endDate) {
        conditions.push("fecha <= ?");
        values.push(filters.endDate);
      }

      if (conditions.length > 0) {
        sql += ` WHERE ${conditions.join(" AND ")}`;
      }

      sql += " ORDER BY fecha DESC, id DESC";

      const result = await databaseService.executeQuery(sql, values);
      return (result?.values as Transaction[]) || [];
    } catch (error) {
      console.error("Error al obtener transacciones:", error);
      return [];
    }
  }

  async getTransactionById(id: number): Promise<Transaction | null> {
    try {
      const sql = "SELECT * FROM movimientos WHERE id = ?";
      const result = await databaseService.executeQuery(sql, [id]);
      return (result?.values?.[0] as Transaction) || null;
    } catch (error) {
      console.error("Error al obtener transacción:", error);
      return null;
    }
  }

  async updateTransaction(
    id: number,
    transaction: Partial<Transaction>,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(transaction).forEach(([key, value]) => {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(value);
        }
      });
      values.push(id);

      const sql = `UPDATE movimientos SET ${updates.join(", ")} WHERE id = ?`;
      const result = await databaseService.executeRun(sql, values);

      if (result && result.changes?.changes && result.changes.changes > 0) {
        return { success: true, message: "Transacción actualizada" };
      }
      return { success: false, message: "No se pudo actualizar" };
    } catch (error) {
      console.error("Error al actualizar transacción:", error);
      return { success: false, message: "Error al actualizar" };
    }
  }

  async deleteTransaction(
    id: number,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const sql = "DELETE FROM movimientos WHERE id = ?";
      const result = await databaseService.executeRun(sql, [id]);

      if (result && result.changes?.changes && result.changes.changes > 0) {
        return { success: true, message: "Transacción eliminada" };
      }
      return { success: false, message: "No se pudo eliminar" };
    } catch (error) {
      console.error("Error al eliminar transacción:", error);
      return { success: false, message: "Error al eliminar" };
    }
  }

  private async checkAndNotifyLimit(transaction: Transaction) {
    const limite = await settingsService.getLimitByCategory(
      transaction.categoria,
    );
    if (limite) {
      const gastosActuales = await this.getCurrentMonthExpensesByCategory(
        transaction.categoria,
      );
      const nuevoTotal = gastosActuales + transaction.monto;

      if (nuevoTotal > limite.montoLimite) {
        const alerts = JSON.parse(localStorage.getItem("alerts") || "[]");
        alerts.push({
          id: Date.now(),
          categoria: transaction.categoria,
          limite: limite.montoLimite,
          gastado: nuevoTotal,
          fecha: new Date().toISOString(),
          leido: false,
        });
        localStorage.setItem("alerts", JSON.stringify(alerts));
      }
    }
  }

  private async getCurrentMonthExpensesByCategory(
    categoria: string,
  ): Promise<number> {
    try {
      const hoy = new Date();
      const primerDia = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
        .toISOString()
        .split("T")[0];
      const ultimoDia = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)
        .toISOString()
        .split("T")[0];

      const sql = `
        SELECT SUM(monto) as total 
        FROM movimientos 
        WHERE categoria = ? 
        AND tipo = 'expense' 
        AND fecha BETWEEN ? AND ?
      `;
      const result = await databaseService.executeQuery(sql, [
        categoria,
        primerDia,
        ultimoDia,
      ]);
      return (result?.values?.[0]?.total as number) || 0;
    } catch (error) {
      console.error("Error al calcular gastos del mes:", error);
      return 0;
    }
  }

  async getCategoriesByType(tipo: TransactionType): Promise<string[]> {
    return CATEGORIAS[tipo];
  }
}

export default new TransactionService();
