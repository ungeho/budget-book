import { useState, useCallback, useEffect } from 'react';
import type { Budget, BudgetStatus, CategorySummary } from '../types';
import { api } from '../utils/api';

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);

  useEffect(() => {
    api.getBudgets().then(setBudgets).catch(console.error);
  }, []);

  const setBudget = useCallback((category: string, amount: number) => {
    setBudgets((prev) => {
      const filtered = prev.filter((b) => b.category !== category);
      if (amount > 0) {
        return [...filtered, { category, amount }];
      }
      return filtered;
    });
    if (amount > 0) {
      api.setBudget(category, amount).catch(console.error);
    } else {
      api.deleteBudget(category).catch(console.error);
    }
  }, []);

  const deleteBudget = useCallback((category: string) => {
    setBudgets((prev) => prev.filter((b) => b.category !== category));
    api.deleteBudget(category).catch(console.error);
  }, []);

  return { budgets, setBudget, deleteBudget };
}

/** 予算と実績を突き合わせ */
export function calcBudgetStatuses(budgets: Budget[], categoryTotals: CategorySummary[]): BudgetStatus[] {
  const spentMap = new Map(categoryTotals.map((c) => [c.category, c.total]));
  return budgets
    .map((b) => {
      const spent = spentMap.get(b.category) ?? 0;
      return {
        category: b.category,
        budget: b.amount,
        spent,
        ratio: b.amount > 0 ? spent / b.amount : 0,
        remaining: b.amount - spent,
      };
    })
    .sort((a, b) => b.ratio - a.ratio);
}
