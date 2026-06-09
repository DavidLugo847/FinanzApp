import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
} from "@capacitor-community/sqlite";
import { Capacitor } from "@capacitor/core";

class NativeDatabaseService {
  private sqlite: SQLiteConnection;
  private db: SQLiteDBConnection | null = null;
  private isInitialized = false;

  constructor() {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  async initDatabase() {
    if (this.isInitialized && this.db) {
      return true;
    }

    try {
      const platform = Capacitor.getPlatform();

      try {
        await this.sqlite.checkConnectionsConsistency();
      } catch (e) {}

      const isConn = await this.sqlite.isConnection("finanzapp_db", false);

      if (isConn.result) {
        this.db = await this.sqlite.retrieveConnection("finanzapp_db", false);
      } else {
        try {
          await this.sqlite.closeConnection("finanzapp_db", false);
        } catch (e) {}

        this.db = await this.sqlite.createConnection(
          "finanzapp_db",
          false,
          "no-encryption",
          1,
          false,
        );
      }

      await this.db.open();

      await this.createTables();

      await this.insertDefaultData();

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error("Error detallado en SQLite nativo:", error);
      return false;
    }
  }

  private async createTables() {
    if (!this.db) return;

    try {
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS usuarios (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL,
          correo TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS movimientos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          tipo TEXT NOT NULL,
          categoria TEXT NOT NULL,
          monto REAL NOT NULL,
          descripcion TEXT,
          fecha TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS limites (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          categoria TEXT UNIQUE NOT NULL,
          monto_limite REAL NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `);
    } catch (error) {
      console.error("Error creando tablas:", error);
      throw error;
    }
  }

  private async insertDefaultData() {
    if (!this.db) return;

    try {
      const users = await this.db.query(
        "SELECT COUNT(*) as count FROM usuarios",
      );
      if (users.values && users.values[0].count === 0) {
        await this.db.run(
          "INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)",
          ["Demo User", "demo@finanzapp.com", "123456"],
        );
      }

      const transactions = await this.db.query(
        "SELECT COUNT(*) as count FROM movimientos",
      );
      if (transactions.values && transactions.values[0].count === 0) {
        const hoy = new Date().toISOString().split("T")[0];
        const ayer = new Date(Date.now() - 86400000)
          .toISOString()
          .split("T")[0];

        await this.db.run(
          "INSERT INTO movimientos (tipo, categoria, monto, descripcion, fecha) VALUES (?, ?, ?, ?, ?)",
          ["income", "Salario", 45000, "Pago mensual", hoy],
        );
        await this.db.run(
          "INSERT INTO movimientos (tipo, categoria, monto, descripcion, fecha) VALUES (?, ?, ?, ?, ?)",
          ["expense", "Alimentación", 1250, "Supermercado", ayer],
        );
      }

      const limits = await this.db.query(
        "SELECT COUNT(*) as count FROM limites",
      );
      if (limits.values && limits.values[0].count === 0) {
        const limites = [
          ["Alimentación", 300],
          ["Transporte", 150],
          ["Entretenimiento", 200],
          ["Compras", 250],
        ];

        for (const [categoria, monto] of limites) {
          await this.db.run(
            "INSERT INTO limites (categoria, monto_limite) VALUES (?, ?)",
            [categoria, monto],
          );
        }
      }
    } catch (error) {
      console.error("Error insertando datos por defecto:", error);
      throw error;
    }
  }

  async executeQuery(sql: string, values?: any[]): Promise<any> {
    if (!this.db) {
      console.error("DB no inicializada en executeQuery");
      return { values: [] };
    }

    try {
      let result;
      if (values && values.length > 0) {
        result = await this.db.query(sql, values);
      } else {
        result = await this.db.query(sql);
      }

      if (result && result.values !== undefined) {
        return { values: result.values };
      } else if (result && Array.isArray(result)) {
        return { values: result };
      } else if (result && result.result && result.result.values) {
        return { values: result.result.values };
      } else {
        return { values: [] };
      }
    } catch (error) {
      console.error("Error en consulta:", sql, error);
      return { values: [] };
    }
  }

  async executeRun(sql: string, values?: any[]): Promise<any> {
    if (!this.db) {
      console.error("DB no inicializada en executeRun");
      return { changes: 0, lastId: -1 };
    }

    try {
      let result;
      if (values && values.length > 0) {
        result = await this.db.run(sql, values);
      } else {
        result = await this.db.run(sql);
      }

      let changes = 0;
      let lastId = -1;

      if (result && typeof result.changes === "number") {
        changes = result.changes;
      } else if (
        result &&
        result.changes &&
        typeof result.changes.changes === "number"
      ) {
        changes = result.changes.changes;
      } else if (result && typeof result.rowsAffected === "number") {
        changes = result.rowsAffected;
      } else {
        changes = 1;
      }

      if (result && typeof result.lastId === "number") {
        lastId = result.lastId;
      } else if (
        result &&
        result.lastId &&
        typeof result.lastId.lastId === "number"
      ) {
        lastId = result.lastId.lastId;
      }

      return {
        changes: { changes },
        lastId: lastId,
        success: changes > 0,
      };
    } catch (error) {
      console.error("Error en ejecución:", sql, error);
      return { changes: { changes: 0 }, lastId: -1, success: false };
    }
  }

  async getDb() {
    return this.db;
  }

  async closeDatabase() {
    if (this.db) {
      await this.sqlite.closeConnection("finanzapp_db", false);
      this.db = null;
      this.isInitialized = false;
    }
  }
}

export default new NativeDatabaseService();
