import type { Transaction, MonthlySummary, CategorySummary, MonthlyBarData, SpendingAlert } from '../types';

/** 指定月 (YYYY-MM) でフィルタ。空文字なら全件返す */
export function filterByMonth(transactions: Transaction[], month: string): Transaction[] {
  if (!month) return transactions;
  return transactions.filter((t) => t.date.startsWith(month));
}

/** 合計収入・支出・収支を算出 */
export function calcSummary(transactions: Transaction[]): MonthlySummary {
  let totalIncome = 0;
  let totalExpense = 0;
  for (const t of transactions) {
    if (t.type === '収入') totalIncome += t.amount;
    else totalExpense += t.amount;
  }
  return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
}

/** カテゴリごとの支出集計 (支出のみ)。ratio は全体支出に対する割合 */
export function calcCategoryTotals(transactions: Transaction[]): CategorySummary[] {
  const map = new Map<string, number>();
  let grandTotal = 0;
  for (const t of transactions) {
    if (t.type !== '支出') continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    grandTotal += t.amount;
  }
  return Array.from(map.entries())
    .map(([category, total]) => ({
      category,
      total,
      ratio: grandTotal > 0 ? total / grandTotal : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

/** データに含まれる月の一覧を取得 (降順) */
export function getAvailableMonths(transactions: Transaction[]): string[] {
  const set = new Set<string>();
  for (const t of transactions) {
    set.add(t.date.slice(0, 7));
  }
  return Array.from(set).sort().reverse();
}

/** 月別の収入・支出データ (棒グラフ用)。直近12ヶ月まで、昇順 */
export function calcMonthlyBars(transactions: Transaction[]): MonthlyBarData[] {
  const map = new Map<string, { income: number; expense: number }>();
  for (const t of transactions) {
    const m = t.date.slice(0, 7);
    const entry = map.get(m) ?? { income: 0, expense: 0 };
    if (t.type === '収入') entry.income += t.amount;
    else entry.expense += t.amount;
    map.set(m, entry);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, data]) => ({
      month,
      label: `${Number(month.slice(5))}月`,
      income: data.income,
      expense: data.expense,
    }));
}

/** 前月と比較して支出が大幅に増えたカテゴリを検出 */
export function detectSpendingAlerts(
  transactions: Transaction[],
  currentMonth: string,
): SpendingAlert[] {
  if (!currentMonth) return [];

  // 前月を算出
  const [y, m] = currentMonth.split('-').map(Number);
  const prevDate = new Date(y, m - 2, 1); // m-1 は今月なので m-2 が前月
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

  const currentTxs = transactions.filter((t) => t.date.startsWith(currentMonth) && t.type === '支出');
  const prevTxs = transactions.filter((t) => t.date.startsWith(prevMonth) && t.type === '支出');

  if (prevTxs.length === 0) return [];

  const currentMap = new Map<string, number>();
  for (const t of currentTxs) {
    currentMap.set(t.category, (currentMap.get(t.category) ?? 0) + t.amount);
  }

  const prevMap = new Map<string, number>();
  for (const t of prevTxs) {
    prevMap.set(t.category, (prevMap.get(t.category) ?? 0) + t.amount);
  }

  const alerts: SpendingAlert[] = [];
  for (const [category, currentAmount] of currentMap) {
    const previousAmount = prevMap.get(category) ?? 0;
    if (previousAmount === 0) continue;
    const increaseRatio = (currentAmount - previousAmount) / previousAmount;
    if (increaseRatio >= 0.3) {
      alerts.push({ category, currentAmount, previousAmount, increaseRatio });
    }
  }

  return alerts.sort((a, b) => b.increaseRatio - a.increaseRatio);
}
