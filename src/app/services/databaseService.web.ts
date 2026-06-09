class WebDatabaseService {
  private data: any = {
    usuarios: [
      {
        id: 1,
        nombre: "Demo User",
        correo: "demo@finanzapp.com",
        password: "123456",
      },
    ],
    movimientos: [
      {
        id: 1,
        tipo: "income",
        categoria: "Salario",
        monto: 45000,
        descripcion: "Pago mensual",
        fecha: new Date().toISOString().split("T")[0],
      },
      {
        id: 2,
        tipo: "expense",
        categoria: "Alimentación",
        monto: 1250,
        descripcion: "Supermercado",
        fecha: new Date().toISOString().split("T")[0],
      },
    ],
    limites: [
      { id: 1, categoria: "Alimentación", monto_limite: 300 },
      { id: 2, categoria: "Transporte", monto_limite: 150 },
    ],
  };

  async initDatabase() {
    return true;
  }

  async executeQuery(sql: string, values?: any[]) {
    if (sql.includes("SELECT * FROM usuarios")) {
      return { values: this.data.usuarios };
    }
    if (sql.includes("SELECT * FROM movimientos")) {
      return { values: this.data.movimientos };
    }
    if (sql.includes("SELECT * FROM limites")) {
      return { values: this.data.limites };
    }
    if (sql.includes("WHERE correo = ?") && values) {
      const user = this.data.usuarios.find((u: any) => u.correo === values[0]);
      return { values: user ? [user] : [] };
    }
    return { values: [] };
  }

  async executeRun(sql: string, values?: any[]) {
    if (sql.includes("INSERT INTO usuarios")) {
      const newUser = {
        id: this.data.usuarios.length + 1,
        nombre: values?.[0],
        correo: values?.[1],
        password: values?.[2],
      };
      this.data.usuarios.push(newUser);
      return { changes: { changes: 1 } };
    }
    if (sql.includes("INSERT INTO movimientos")) {
      const newTransaction = {
        id: this.data.movimientos.length + 1,
        tipo: values?.[0],
        categoria: values?.[1],
        monto: values?.[2],
        descripcion: values?.[3],
        fecha: values?.[4],
      };
      this.data.movimientos.push(newTransaction);
      return { changes: { changes: 1 } };
    }
    return { changes: { changes: 1 } };
  }

  async getDb() {
    return null;
  }
  async closeDatabase() {}
}

export default new WebDatabaseService();
