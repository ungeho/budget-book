import type { Transaction, Subscription, Budget, ThemeMode } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from './categories';

const TX_KEY = 'budget-book-transactions';
const EXPENSE_CAT_KEY = 'budget-book-expense-categories';
const INCOME_CAT_KEY = 'budget-book-income-categories';
const SUB_KEY = 'budget-book-subscriptions';
const BUDGET_KEY = 'budget-book-budgets';
const THEME_KEY = 'budget-book-theme';

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  localStorage.setItem(TX_KEY, JSON.stringify(transactions));
}

export function loadCategories(type: '支出' | '収入'): string[] {
  const key = type === '支出' ? EXPENSE_CAT_KEY : INCOME_CAT_KEY;
  const defaults = type === '支出' ? DEFAULT_EXPENSE_CATEGORIES : DEFAULT_INCOME_CATEGORIES;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [...defaults];
  } catch {
    return [...defaults];
  }
}

export function saveCategories(type: '支出' | '収入', categories: string[]): void {
  const key = type === '支出' ? EXPENSE_CAT_KEY : INCOME_CAT_KEY;
  localStorage.setItem(key, JSON.stringify(categories));
}

export function loadSubscriptions(): Subscription[] {
  try {
    const raw = localStorage.getItem(SUB_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSubscriptions(subs: Subscription[]): void {
  localStorage.setItem(SUB_KEY, JSON.stringify(subs));
}

export function loadBudgets(): Budget[] {
  try {
    const raw = localStorage.getItem(BUDGET_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBudgets(budgets: Budget[]): void {
  localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
}

export function loadTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch { /* ignore */ }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}
