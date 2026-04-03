import { useState, useCallback, useEffect } from 'react';
import type { Transaction, TransactionType } from '../types';
import { loadTransactions, saveTransactions } from '../utils/storage';

export interface TransactionInput {
  date: string;
  type: TransactionType;
  category: string;
  amount: number;
  memo: string;
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const addTransaction = useCallback((input: TransactionInput) => {
    const newTx: Transaction = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
  }, []);

  const updateTransaction = useCallback((id: string, input: TransactionInput) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...input } : t))
    );
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const importTransactions = useCallback((inputs: TransactionInput[]) => {
    const now = new Date().toISOString();
    const newTxs = inputs.map((input) => ({
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
    }));
    setTransactions((prev) => [...newTxs, ...prev]);
  }, []);

  return { transactions, addTransaction, updateTransaction, deleteTransaction, importTransactions };
}
