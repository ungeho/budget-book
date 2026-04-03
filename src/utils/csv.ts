import type { Transaction, TransactionType } from '../types';

const CSV_HEADER = '日付,種別,カテゴリ,金額,メモ';

export function transactionsToCsv(transactions: Transaction[]): string {
  const rows = transactions.map((t) => {
    const memo = t.memo.replace(/"/g, '""');
    return `${t.date},${t.type},${t.category},${t.amount},"${memo}"`;
  });
  return [CSV_HEADER, ...rows].join('\n');
}

export function downloadCsv(csv: string, filename: string): void {
  const bom = '\uFEFF'; // Excel用BOM
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface CsvParseResult {
  transactions: Omit<Transaction, 'id' | 'createdAt'>[];
  errors: string[];
}

export function parseCsv(text: string): CsvParseResult {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const transactions: Omit<Transaction, 'id' | 'createdAt'>[] = [];
  const errors: string[] = [];

  // ヘッダー行を飛ばす (先頭行に「日付」が含まれていれば)
  const start = lines[0]?.includes('日付') ? 1 : 0;

  for (let i = start; i < lines.length; i++) {
    const lineNum = i + 1;
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 4) {
      errors.push(`${lineNum}行目: 列が不足しています`);
      continue;
    }

    const [dateStr, typeStr, category, amountStr, ...rest] = cols;
    const memo = rest.join(',');

    // 日付チェック
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      errors.push(`${lineNum}行目: 日付の形式が不正です (${dateStr})`);
      continue;
    }

    // 種別チェック
    if (typeStr !== '収入' && typeStr !== '支出') {
      errors.push(`${lineNum}行目: 種別は「収入」か「支出」にしてください (${typeStr})`);
      continue;
    }

    // 金額チェック
    const amount = Number(amountStr);
    if (isNaN(amount) || amount <= 0 || !Number.isInteger(amount)) {
      errors.push(`${lineNum}行目: 金額が不正です (${amountStr})`);
      continue;
    }

    transactions.push({
      date: dateStr,
      type: typeStr as TransactionType,
      category: category || 'その他',
      amount,
      memo: memo.replace(/^"|"$/g, '').replace(/""/g, '"'),
    });
  }

  return { transactions, errors };
}

/** シンプルなCSV行パーサー (ダブルクォート対応) */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
  }
  result.push(current);
  return result;
}
