import { useState, useCallback, useEffect } from 'react';
import type { Transaction, TransactionType } from '../types';
import { api } from '../utils/api';

export interface TransactionInput {
  date: string;
  type: TransactionType;
  category: string;
  amount: number;
  memo: string;
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    api.getTransactions().then(setTransactions).catch(console.error);
  }, []);

  const addTransaction = useCallback((input: TransactionInput) => {
    const newTx: Transaction = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    api.addTransaction(newTx).catch(console.error);
  }, []);

  const updateTransaction = useCallback((id: string, input: TransactionInput) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...input } : t))
    );
    api.updateTransaction(id, input).catch(console.error);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    api.deleteTransaction(id).catch(console.error);
  }, []);

  const importTransactions = useCallback((inputs: TransactionInput[]) => {
    const now = new Date().toISOString();
    const newTxs = inputs.map((input) => ({
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
    }));
    setTransactions((prev) => [...newTxs, ...prev]);
    api.bulkAddTransactions(newTxs).catch(console.error);
  }, []);

  return { transactions, addTransaction, updateTransaction, deleteTransaction, importTransactions };
}
