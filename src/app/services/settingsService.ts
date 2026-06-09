import databaseService from "./databaseService";
import { Limit } from "../models/Limits";

class SettingsService {
  private darkMode: boolean = false;
  private notificationsEnabled: boolean = true;

  constructor() {
    this.darkMode = localStorage.getItem("darkMode") === "true";
    this.notificationsEnabled =
      localStorage.getItem("notificationsEnabled") !== "false";
    this.applyTheme();
  }

  async saveLimit(
    categoria: string,
    montoLimite: number,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const sql = `
        INSERT OR REPLACE INTO limites (categoria, monto_limite) 
        VALUES (?, ?)
      `;
      const result = await databaseService.executeRun(sql, [
        categoria,
        montoLimite,
      ]);

      if (result && result.changes?.changes && result.changes.changes > 0) {
        return { success: true, message: "Límite guardado correctamente" };
      }
      return { success: false, message: "Error al guardar el límite" };
    } catch (error) {
      console.error("Error al guardar límite:", error);
      return { success: false, message: "Error al guardar el límite" };
    }
  }

  async getLimits(): Promise<Limit[]> {
    try {
      const sql = "SELECT * FROM limites ORDER BY categoria";
      const result = await databaseService.executeQuery(sql);

      const limits = (result?.values as any[]) || [];
      return limits.map((limit) => ({
        id: limit.id,
        categoria: limit.categoria,
        montoLimite: limit.monto_limite,
        monto_limite: limit.monto_limite,
        created_at: limit.created_at,
      })) as Limit[];
    } catch (error) {
      console.error("Error al obtener límites:", error);
      return [];
    }
  }

  async getLimitByCategory(categoria: string): Promise<Limit | null> {
    try {
      const sql = "SELECT * FROM limites WHERE categoria = ?";
      const result = await databaseService.executeQuery(sql, [categoria]);
      const limit = result?.values?.[0] as any;
      if (limit) {
        return {
          id: limit.id,
          categoria: limit.categoria,
          montoLimite: limit.monto_limite,
          monto_limite: limit.monto_limite,
          created_at: limit.created_at,
        } as Limit;
      }
      return null;
    } catch (error) {
      console.error("Error al obtener límite por categoría:", error);
      return null;
    }
  }

  async updateLimit(
    categoria: string,
    nuevoMonto: number,
  ): Promise<{ success: boolean; message: string }> {
    return this.saveLimit(categoria, nuevoMonto);
  }

  async deleteLimit(
    categoria: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const sql = "DELETE FROM limites WHERE categoria = ?";
      const result = await databaseService.executeRun(sql, [categoria]);

      if (result && result.changes?.changes && result.changes.changes > 0) {
        return { success: true, message: "Límite eliminado" };
      }
      return { success: false, message: "No se encontró el límite" };
    } catch (error) {
      console.error("Error al eliminar límite:", error);
      return { success: false, message: "Error al eliminar" };
    }
  }

  setDarkMode(enabled: boolean) {
    this.darkMode = enabled;
    localStorage.setItem("darkMode", String(enabled));
    this.applyTheme();
  }

  getDarkMode(): boolean {
    return this.darkMode;
  }

  setNotificationsEnabled(enabled: boolean) {
    this.notificationsEnabled = enabled;
    localStorage.setItem("notificationsEnabled", String(enabled));
  }

  getNotificationsEnabled(): boolean {
    return this.notificationsEnabled;
  }

  private applyTheme() {
    if (this.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }

  async getUnreadAlerts(): Promise<any[]> {
    const alerts = JSON.parse(localStorage.getItem("alerts") || "[]");
    return alerts.filter((a: any) => !a.leido);
  }

  async markAlertAsRead(alertId: number) {
    const alerts = JSON.parse(localStorage.getItem("alerts") || "[]");
    const updatedAlerts = alerts.map((a: any) =>
      a.id === alertId ? { ...a, leido: true } : a,
    );
    localStorage.setItem("alerts", JSON.stringify(updatedAlerts));
  }

  async clearAllAlerts() {
    localStorage.removeItem("alerts");
  }
}

export default new SettingsService();
