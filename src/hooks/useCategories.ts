import { useState, useCallback } from 'react';
import type { TransactionType } from '../types';
import { loadCategories, saveCategories } from '../utils/storage';

export function useCategories() {
  const [expenseCategories, setExpenseCategories] = useState<string[]>(() => loadCategories('支出'));
  const [incomeCategories, setIncomeCategories] = useState<string[]>(() => loadCategories('収入'));

  const addCategory = useCallback((type: TransactionType, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return false;

    if (type === '支出') {
      if (expenseCategories.includes(trimmed)) return false;
      const next = [...expenseCategories, trimmed];
      setExpenseCategories(next);
      saveCategories('支出', next);
    } else {
      if (incomeCategories.includes(trimmed)) return false;
      const next = [...incomeCategories, trimmed];
      setIncomeCategories(next);
      saveCategories('収入', next);
    }
    return true;
  }, [expenseCategories, incomeCategories]);

  const getCategories = useCallback((type: TransactionType) => {
    return type === '支出' ? expenseCategories : incomeCategories;
  }, [expenseCategories, incomeCategories]);

  return { expenseCategories, incomeCategories, addCategory, getCategories };
}
