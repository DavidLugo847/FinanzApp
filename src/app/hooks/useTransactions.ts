import { useState, useEffect } from "react";
import transactionService from "../services/transactionService";
import { Transaction } from "../models/Transactions";

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTransactions = async (filters?: any) => {
    setLoading(true);
    const data = await transactionService.getTransactions(filters);
    setTransactions(data);
    setLoading(false);
  };

  const addTransaction = async (transaction: Transaction) => {
    const success = await transactionService.createTransaction(transaction);
    if (success) {
      await loadTransactions();
    }
    return success;
  };

  const updateTransaction = async (
    id: number,
    transaction: Partial<Transaction>,
  ) => {
    const success = await transactionService.updateTransaction(id, transaction);
    if (success) {
      await loadTransactions();
    }
    return success;
  };

  const deleteTransaction = async (id: number) => {
    const success = await transactionService.deleteTransaction(id);
    if (success) {
      await loadTransactions();
    }
    return success;
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  return {
    transactions,
    loading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    refreshTransactions: loadTransactions,
  };
};
