import { useState } from 'react';
import type { Subscription } from '../types';
import type { SubscriptionInput } from '../hooks/useSubscriptions';

interface Props {
  subscriptions: Subscription[];
  monthlyCost: number;
  categories: string[];
  onAdd: (input: SubscriptionInput) => void;
  onDelete: (id: string) => void;
}

export default function SubscriptionManager({ subscriptions, monthlyCost, categories, onAdd, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0] ?? 'その他');
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [nextDate, setNextDate] = useState('');
  const [memo, setMemo] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(amount);
    if (!name.trim() || !parsed || parsed <= 0 || !nextDate) return;
    onAdd({ name: name.trim(), amount: parsed, category, cycle, nextBillingDate: nextDate, memo });
    setName('');
    setAmount('');
    setMemo('');
    setShowForm(false);
  }

  return (
    <div className="sub-manager">
      <div className="sub-header">
        <div>
          <h2>サブスク管理</h2>
          <p className="sub-total">月額合計 <strong>¥{monthlyCost.toLocaleString('ja-JP')}</strong></p>
        </div>
        <button className="sub-add-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? '閉じる' : '+ 追加'}
        </button>
      </div>

      {showForm && (
        <form className="sub-form" onSubmit={handleSubmit}>
          <input type="text" placeholder="サービス名" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="sub-form-row">
            <input type="number" min="1" placeholder="金額" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <select value={cycle} onChange={(e) => setCycle(e.target.value as 'monthly' | 'yearly')}>
              <option value="monthly">月額</option>
              <option value="yearly">年額</option>
            </select>
          </div>
          <div className="sub-form-row">
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} required />
          </div>
          <input type="text" placeholder="メモ (任意)" value={memo} onChange={(e) => setMemo(e.target.value)} />
          <button type="submit" className="submit-btn">登録</button>
        </form>
      )}

      {subscriptions.length === 0 && !showForm && (
        <p className="empty">サブスクリプションが未登録です</p>
      )}

      {subscriptions.length > 0 && (
        <ul className="sub-list">
          {subscriptions.map((s) => (
            <li key={s.id} className="sub-item">
              <div className="sub-info">
                <span className="sub-name">{s.name}</span>
                <span className="sub-badge">{s.category}</span>
              </div>
              <div className="sub-detail">
                <span className="sub-amount">
                  ¥{s.amount.toLocaleString('ja-JP')}
                  <span className="sub-cycle">/{s.cycle === 'monthly' ? '月' : '年'}</span>
                </span>
                {s.cycle === 'yearly' && (
                  <span className="sub-monthly">(月 ¥{Math.round(s.amount / 12).toLocaleString('ja-JP')})</span>
                )}
                <span className="sub-next">次回: {s.nextBillingDate}</span>
                {confirmId === s.id ? (
                  <span className="confirm-group">
                    <button className="confirm-yes" onClick={() => { onDelete(s.id); setConfirmId(null); }}>削除</button>
                    <button className="confirm-no" onClick={() => setConfirmId(null)}>戻す</button>
                  </span>
                ) : (
                  <button className="delete-btn" onClick={() => setConfirmId(s.id)}>×</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
