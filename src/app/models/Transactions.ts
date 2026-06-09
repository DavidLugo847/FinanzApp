export type TransactionType = "income" | "expense";

export interface Transaction {
  id?: number;
  tipo: TransactionType;
  categoria: string;
  monto: number;
  descripcion: string;
  fecha: string;
  created_at?: string;
}

export const CATEGORIAS = {
  income: [
    "Salario",
    "Freelance",
    "Inversiones",
    "Regalos",
    "Ventas",
    "Reembolsos",
    "Otros ingresos",
  ],
  expense: [
    "Alimentación",
    "Transporte",
    "Vivienda",
    "Entretenimiento",
    "Salud",
    "Educación",
    "Servicios",
    "Compras",
    "Ropa",
    "Tecnología",
    "Mascotas",
    "Regalos",
    "Viajes",
    "Otros gastos",
  ],
};
