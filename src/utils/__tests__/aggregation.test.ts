import { describe, it, expect } from 'vitest';
import type { Transaction } from '../../types';
import {
  filterByMonth,
  calcSummary,
  calcCategoryTotals,
  calcMonthlyBars,
  getAvailableMonths,
  detectSpendingAlerts,
} from '../aggregation';

function tx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: crypto.randomUUID(),
    date: '2026-04-01',
    type: '支出',
    category: '食費',
    amount: 1000,
    memo: '',
    createdAt: '2026-04-01T00:00:00Z',
    ...overrides,
  };
}

describe('filterByMonth', () => {
  const data = [
    tx({ date: '2026-03-15' }),
    tx({ date: '2026-04-01' }),
    tx({ date: '2026-04-20' }),
  ];

  it('空文字なら全件返す', () => {
    expect(filterByMonth(data, '')).toHaveLength(3);
  });

  it('指定月でフィルタできる', () => {
    expect(filterByMonth(data, '2026-04')).toHaveLength(2);
    expect(filterByMonth(data, '2026-03')).toHaveLength(1);
  });

  it('該当なしなら空配列', () => {
    expect(filterByMonth(data, '2025-01')).toHaveLength(0);
  });
});

describe('calcSummary', () => {
  it('収入と支出を正しく集計する', () => {
    const data = [
      tx({ type: '収入', amount: 5000 }),
      tx({ type: '支出', amount: 3000 }),
      tx({ type: '支出', amount: 1000 }),
    ];
    const result = calcSummary(data);
    expect(result.totalIncome).toBe(5000);
    expect(result.totalExpense).toBe(4000);
    expect(result.balance).toBe(1000);
  });

  it('空配列ならすべて0', () => {
    const result = calcSummary([]);
    expect(result.totalIncome).toBe(0);
    expect(result.totalExpense).toBe(0);
    expect(result.balance).toBe(0);
  });

  it('支出のみならbalanceがマイナス', () => {
    const data = [tx({ type: '支出', amount: 2000 })];
    expect(calcSummary(data).balance).toBe(-2000);
  });
});

describe('calcCategoryTotals', () => {
  it('カテゴリごとに支出を集計する', () => {
    const data = [
      tx({ type: '支出', category: '食費', amount: 3000 }),
      tx({ type: '支出', category: '交通費', amount: 1000 }),
      tx({ type: '支出', category: '食費', amount: 2000 }),
      tx({ type: '収入', category: '給与', amount: 50000 }),
    ];
    const result = calcCategoryTotals(data);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ category: '食費', total: 5000, ratio: 5000 / 6000 });
    expect(result[1]).toEqual({ category: '交通費', total: 1000, ratio: 1000 / 6000 });
  });

  it('収入だけなら空配列', () => {
    const data = [tx({ type: '収入', amount: 5000 })];
    expect(calcCategoryTotals(data)).toHaveLength(0);
  });

  it('金額の大きい順にソートされる', () => {
    const data = [
      tx({ category: 'A', amount: 100 }),
      tx({ category: 'B', amount: 500 }),
      tx({ category: 'C', amount: 300 }),
    ];
    const names = calcCategoryTotals(data).map((c) => c.category);
    expect(names).toEqual(['B', 'C', 'A']);
  });
});

describe('getAvailableMonths', () => {
  it('月を降順で返す', () => {
    const data = [
      tx({ date: '2026-01-10' }),
      tx({ date: '2026-04-01' }),
      tx({ date: '2026-02-15' }),
      tx({ date: '2026-04-20' }),
    ];
    expect(getAvailableMonths(data)).toEqual(['2026-04', '2026-02', '2026-01']);
  });

  it('空配列なら空', () => {
    expect(getAvailableMonths([])).toEqual([]);
  });
});

describe('calcMonthlyBars', () => {
  it('月別に収入・支出を集計する', () => {
    const data = [
      tx({ date: '2026-03-01', type: '収入', amount: 5000 }),
      tx({ date: '2026-03-15', type: '支出', amount: 2000 }),
      tx({ date: '2026-04-01', type: '支出', amount: 1000 }),
    ];
    const result = calcMonthlyBars(data);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ month: '2026-03', income: 5000, expense: 2000 });
    expect(result[1]).toMatchObject({ month: '2026-04', income: 0, expense: 1000 });
  });

  it('昇順で返す', () => {
    const data = [
      tx({ date: '2026-12-01' }),
      tx({ date: '2026-01-01' }),
    ];
    const months = calcMonthlyBars(data).map((d) => d.month);
    expect(months).toEqual(['2026-01', '2026-12']);
  });

  it('直近12ヶ月に制限する', () => {
    const data = Array.from({ length: 15 }, (_, i) => {
      const m = String(i + 1).padStart(2, '0');
      return tx({ date: `2025-${m}-01` });
    });
    expect(calcMonthlyBars(data)).toHaveLength(12);
  });

  it('ラベルが月数字+月になる', () => {
    const data = [tx({ date: '2026-04-01' })];
    expect(calcMonthlyBars(data)[0].label).toBe('4月');
  });
});

describe('detectSpendingAlerts', () => {
  it('前月比30%以上増のカテゴリを検出する', () => {
    const data = [
      tx({ date: '2026-03-01', category: '食費', amount: 10000 }),
      tx({ date: '2026-04-01', category: '食費', amount: 15000 }),
    ];
    const alerts = detectSpendingAlerts(data, '2026-04');
    expect(alerts).toHaveLength(1);
    expect(alerts[0].category).toBe('食費');
    expect(alerts[0].increaseRatio).toBe(0.5);
  });

  it('前月比30%未満は検出しない', () => {
    const data = [
      tx({ date: '2026-03-01', category: '食費', amount: 10000 }),
      tx({ date: '2026-04-01', category: '食費', amount: 12000 }),
    ];
    const alerts = detectSpendingAlerts(data, '2026-04');
    expect(alerts).toHaveLength(0);
  });

  it('前月データなしなら空', () => {
    const data = [
      tx({ date: '2026-04-01', category: '食費', amount: 15000 }),
    ];
    const alerts = detectSpendingAlerts(data, '2026-04');
    expect(alerts).toHaveLength(0);
  });

  it('月指定が空文字なら空', () => {
    expect(detectSpendingAlerts([], '')).toHaveLength(0);
  });

  it('増加率が大きい順にソートされる', () => {
    const data = [
      tx({ date: '2026-03-01', category: '食費', amount: 10000 }),
      tx({ date: '2026-03-01', category: '交通費', amount: 5000 }),
      tx({ date: '2026-04-01', category: '食費', amount: 14000 }),   // +40%
      tx({ date: '2026-04-01', category: '交通費', amount: 10000 }), // +100%
    ];
    const alerts = detectSpendingAlerts(data, '2026-04');
    expect(alerts[0].category).toBe('交通費');
    expect(alerts[1].category).toBe('食費');
  });
});
