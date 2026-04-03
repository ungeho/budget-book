import { useState, useCallback, useEffect } from 'react';
import type { TransactionType } from '../types';
import { api } from '../utils/api';

export function useCategories() {
  const [expenseCategories, setExpenseCategories] = useState<string[]>([]);
  const [incomeCategories, setIncomeCategories] = useState<string[]>([]);

  useEffect(() => {
    api.getCategories().then(({ expense, income }) => {
      setExpenseCategories(expense);
      setIncomeCategories(income);
    }).catch(console.error);
  }, []);

  const addCategory = useCallback((type: TransactionType, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return false;

    if (type === '支出') {
      if (expenseCategories.includes(trimmed)) return false;
      setExpenseCategories((prev) => [...prev, trimmed]);
    } else {
      if (incomeCategories.includes(trimmed)) return false;
      setIncomeCategories((prev) => [...prev, trimmed]);
    }
    api.addCategory(type, trimmed).catch(console.error);
    return true;
  }, [expenseCategories, incomeCategories]);

  const getCategories = useCallback((type: TransactionType) => {
    return type === '支出' ? expenseCategories : incomeCategories;
  }, [expenseCategories, incomeCategories]);

  return { expenseCategories, incomeCategories, addCategory, getCategories };
}
