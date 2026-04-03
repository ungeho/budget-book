import { useState } from 'react';
import type { Budget, BudgetStatus } from '../types';

interface Props {
  budgets: Budget[];
  statuses: BudgetStatus[];
  categories: string[];
  onSet: (category: string, amount: number) => void;
  onDelete: (category: string) => void;
}

function formatYen(n: number): string {
  return n.toLocaleString('ja-JP');
}

export default function BudgetManager({ budgets, statuses, categories, onSet, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');

  const existingCats = new Set(budgets.map((b) => b.category));
  const availableCats = categories.filter((c) => !existingCats.has(c));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(amount);
    if (!category || !parsed || parsed <= 0) return;
    onSet(category, parsed);
    setCategory('');
    setAmount('');
    setShowForm(false);
  }

  return (
    <div className="budget-manager">
      <div className="budget-header">
        <h3>月間予算</h3>
        {availableCats.length > 0 && (
          <button className="sub-add-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '閉じる' : '+ 設定'}
          </button>
        )}
      </div>

      {showForm && (
        <form className="budget-form" onSubmit={handleSubmit}>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">カテゴリを選択</option>
            {availableCats.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            placeholder="予算額"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button type="submit" className="new-cat-btn">設定</button>
        </form>
      )}

      {statuses.length === 0 && !showForm && (
        <p className="empty">予算が未設定です</p>
      )}

      {statuses.length > 0 && (
        <ul className="budget-list">
          {statuses.map((s) => {
            const overBudget = s.ratio >= 1;
            const warning = s.ratio >= 0.8 && !overBudget;
            return (
              <li key={s.category} className={`budget-item ${overBudget ? 'over' : warning ? 'warn' : ''}`}>
                <div className="budget-top">
                  <span className="budget-cat">{s.category}</span>
                  <button className="budget-del" onClick={() => onDelete(s.category)}>×</button>
                </div>
                <div className="budget-bar-bg">
                  <div
                    className="budget-bar"
                    style={{ width: `${Math.min(s.ratio * 100, 100)}%` }}
                  />
                </div>
                <div className="budget-nums">
                  <span>¥{formatYen(s.spent)} / ¥{formatYen(s.budget)}</span>
                  <span className={`budget-remain ${overBudget ? 'over' : ''}`}>
                    {overBudget
                      ? `¥${formatYen(-s.remaining)} 超過`
                      : `残り ¥${formatYen(s.remaining)}`}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
