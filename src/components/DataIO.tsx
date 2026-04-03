import { useRef, useState } from 'react';
import type { Transaction } from '../types';
import type { TransactionInput } from '../hooks/useTransactions';
import { transactionsToCsv, downloadCsv, parseCsv } from '../utils/csv';

interface Props {
  transactions: Transaction[];
  onImport: (inputs: TransactionInput[]) => void;
}

export default function DataIO({ transactions, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importResult, setImportResult] = useState<{ count: number; errors: string[] } | null>(null);

  function handleExport() {
    const csv = transactionsToCsv(transactions);
    const date = new Date().toISOString().slice(0, 10);
    downloadCsv(csv, `家計簿_${date}.csv`);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const { transactions: parsed, errors } = parseCsv(text);
      if (parsed.length > 0) {
        onImport(parsed);
      }
      setImportResult({ count: parsed.length, errors });
    };
    reader.readAsText(file);

    // 同じファイルを再選択できるようリセット
    e.target.value = '';
  }

  return (
    <div className="data-io">
      <div className="data-io-buttons">
        <button type="button" className="io-btn" onClick={handleExport} disabled={transactions.length === 0}>
          CSVエクスポート
        </button>
        <button type="button" className="io-btn" onClick={() => fileRef.current?.click()}>
          CSVインポート
        </button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={handleFileChange} />
      </div>
      {importResult && (
        <div className={`import-result ${importResult.errors.length > 0 ? 'has-errors' : ''}`}>
          <p>{importResult.count}件をインポートしました</p>
          {importResult.errors.length > 0 && (
            <details>
              <summary>エラー ({importResult.errors.length}件)</summary>
              <ul>
                {importResult.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </details>
          )}
          <button className="result-close" onClick={() => setImportResult(null)}>×</button>
        </div>
      )}
    </div>
  );
}
