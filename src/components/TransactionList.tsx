import { useState } from 'react';
import type { Transaction } from '../types';

interface Props {
  transactions: Transaction[];
  editingId: string | null;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export default function TransactionList({ transactions, editingId, onEdit, onDelete }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  if (transactions.length === 0) {
    return <p className="empty">データがありません</p>;
  }

  return (
    <ul className="tx-list">
      {transactions.map((t) => (
        <li
          key={t.id}
          className={`tx-item ${t.type === '収入' ? 'income' : 'expense'} ${editingId === t.id ? 'editing' : ''}`}
        >
          <div className="tx-main">
            <span className="tx-date">{t.date}</span>
            <span className={`tx-type-badge ${t.type === '収入' ? 'income' : 'expense'}`}>
              {t.type}
            </span>
            <span className="tx-category">{t.category}</span>
          </div>
          <div className="tx-detail">
            <span className="tx-amount">
              {t.type === '収入' ? '+' : '-'}¥{t.amount.toLocaleString('ja-JP')}
            </span>
            {t.memo && <span className="tx-memo">{t.memo}</span>}
            <button className="edit-btn" onClick={() => onEdit(t)} title="編集">
              &#9998;
            </button>
            {confirmId === t.id ? (
              <span className="confirm-group">
                <button
                  className="confirm-yes"
                  onClick={() => { onDelete(t.id); setConfirmId(null); }}
                >
                  削除
                </button>
                <button
                  className="confirm-no"
                  onClick={() => setConfirmId(null)}
                >
                  戻す
                </button>
              </span>
            ) : (
              <button className="delete-btn" onClick={() => setConfirmId(t.id)} title="削除">
                ×
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
