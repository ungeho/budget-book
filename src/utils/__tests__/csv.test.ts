import { describe, it, expect } from 'vitest';
import type { Transaction } from '../../types';
import { transactionsToCsv, parseCsv } from '../csv';

function tx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'test-id',
    date: '2026-04-01',
    type: '支出',
    category: '食費',
    amount: 1000,
    memo: '',
    createdAt: '2026-04-01T00:00:00Z',
    ...overrides,
  };
}

describe('transactionsToCsv', () => {
  it('ヘッダー付きCSVを生成する', () => {
    const csv = transactionsToCsv([tx()]);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('日付,種別,カテゴリ,金額,メモ');
    expect(lines[1]).toBe('2026-04-01,支出,食費,1000,""');
  });

  it('メモのダブルクォートをエスケープする', () => {
    const csv = transactionsToCsv([tx({ memo: 'テスト"メモ' })]);
    expect(csv).toContain('"テスト""メモ"');
  });
});

describe('parseCsv', () => {
  it('ヘッダー付きCSVをパースできる', () => {
    const text = '日付,種別,カテゴリ,金額,メモ\n2026-04-01,支出,食費,1000,ランチ';
    const { transactions, errors } = parseCsv(text);
    expect(errors).toHaveLength(0);
    expect(transactions).toHaveLength(1);
    expect(transactions[0]).toEqual({
      date: '2026-04-01',
      type: '支出',
      category: '食費',
      amount: 1000,
      memo: 'ランチ',
    });
  });

  it('ヘッダーなしCSVもパースできる', () => {
    const text = '2026-04-01,収入,給与,300000,';
    const { transactions } = parseCsv(text);
    expect(transactions).toHaveLength(1);
    expect(transactions[0].type).toBe('収入');
  });

  it('不正な日付をエラーとして報告する', () => {
    const text = '日付,種別,カテゴリ,金額,メモ\n04/01/2026,支出,食費,1000,';
    const { transactions, errors } = parseCsv(text);
    expect(transactions).toHaveLength(0);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('日付');
  });

  it('不正な種別をエラーとして報告する', () => {
    const text = '2026-04-01,出費,食費,1000,';
    const { transactions, errors } = parseCsv(text);
    expect(transactions).toHaveLength(0);
    expect(errors[0]).toContain('種別');
  });

  it('金額0以下をエラーとして報告する', () => {
    const text = '2026-04-01,支出,食費,0,';
    const { errors } = parseCsv(text);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('金額');
  });

  it('小数の金額をエラーとして報告する', () => {
    const text = '2026-04-01,支出,食費,99.5,';
    const { errors } = parseCsv(text);
    expect(errors).toHaveLength(1);
  });

  it('列不足をエラーとして報告する', () => {
    const text = '2026-04-01,支出';
    const { errors } = parseCsv(text);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('列');
  });

  it('エクスポートしたCSVをラウンドトリップできる', () => {
    const original = [
      tx({ memo: 'カフェ,コーヒー' }),
      tx({ type: '収入', category: '給与', amount: 300000, memo: '' }),
    ];
    const csv = transactionsToCsv(original);
    const { transactions, errors } = parseCsv(csv);
    expect(errors).toHaveLength(0);
    expect(transactions).toHaveLength(2);
    expect(transactions[0].memo).toBe('カフェ,コーヒー');
    expect(transactions[1].amount).toBe(300000);
  });
});
