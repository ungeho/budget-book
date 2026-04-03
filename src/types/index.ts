export type TransactionType = '収入' | '支出';

export interface Transaction {
  id: string;
  date: string;        // YYYY-MM-DD
  type: TransactionType;
  category: string;
  amount: number;
  memo: string;
  createdAt: string;   // ISO string
}

export interface MonthlySummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface CategorySummary {
  category: string;
  total: number;
  ratio: number; // 全体支出に対する割合 (0-1)
}

export interface MonthlyBarData {
  month: string;       // YYYY-MM
  label: string;       // 表示用 (例: "4月")
  income: number;
  expense: number;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  category: string;
  cycle: 'monthly' | 'yearly';
  nextBillingDate: string; // YYYY-MM-DD
  memo: string;
}

export interface SpendingAlert {
  category: string;
  currentAmount: number;
  previousAmount: number;
  increaseRatio: number; // 前月比 (例: 0.5 = 50%増)
}

export interface Budget {
  category: string;
  amount: number;
}

export interface BudgetStatus {
  category: string;
  budget: number;
  spent: number;
  ratio: number;    // spent / budget (0~)
  remaining: number; // budget - spent
}

export type ThemeMode = 'light' | 'dark';

export type MobileTab = 'input' | 'stats' | 'list';
