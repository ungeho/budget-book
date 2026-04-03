import { useState, useEffect } from 'react';
import type { Transaction, TransactionType } from '../types';
import type { TransactionInput } from '../hooks/useTransactions';

interface Props {
  categories: string[];
  onSubmit: (input: TransactionInput) => void;
  onTypeChange: (type: TransactionType) => void;
  onAddCategory: (type: TransactionType, name: string) => boolean;
  editTarget: Transaction | null;
  onCancelEdit: () => void;
}

interface FormErrors {
  date?: string;
  amount?: string;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function TransactionForm({
  categories,
  onSubmit,
  onTypeChange,
  onAddCategory,
  editTarget,
  onCancelEdit,
}: Props) {
  const [date, setDate] = useState(today);
  const [type, setType] = useState<TransactionType>('支出');
  const [category, setCategory] = useState(categories[0] ?? '');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [newCatName, setNewCatName] = useState('');
  const [showNewCat, setShowNewCat] = useState(false);
  const [catError, setCatError] = useState('');

  // 編集対象が変わったらフォームを反映
  useEffect(() => {
    if (editTarget) {
      setDate(editTarget.date);
      setType(editTarget.type);
      setCategory(editTarget.category);
      setAmount(String(editTarget.amount));
      setMemo(editTarget.memo);
      setErrors({});
      onTypeChange(editTarget.type);
    }
  }, [editTarget, onTypeChange]);

  // categoriesが変わったら選択中のカテゴリが一覧にないならリセット
  useEffect(() => {
    if (categories.length > 0 && !categories.includes(category)) {
      setCategory(categories[0]);
    }
  }, [categories, category]);

  function handleTypeChange(newType: TransactionType) {
    setType(newType);
    onTypeChange(newType);
  }

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!date) errs.date = '日付を入力してください';
    const parsed = Number(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      errs.amount = '1円以上の金額を入力してください';
    } else if (parsed > 999_999_999) {
      errs.amount = '金額が大きすぎます';
    } else if (!Number.isInteger(parsed)) {
      errs.amount = '整数で入力してください';
    }
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    onSubmit({ date, type, category, amount: Number(amount), memo });

    if (!editTarget) {
      setAmount('');
      setMemo('');
    }
    setErrors({});
  }

  function handleCancel() {
    onCancelEdit();
    setDate(today());
    setType('支出');
    onTypeChange('支出');
    setAmount('');
    setMemo('');
    setErrors({});
  }

  function handleAddCategory() {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setCatError('カテゴリ名を入力してください');
      return;
    }
    const ok = onAddCategory(type, trimmed);
    if (!ok) {
      setCatError('既に存在するカテゴリです');
      return;
    }
    setCategory(trimmed);
    setNewCatName('');
    setShowNewCat(false);
    setCatError('');
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label>
          日付
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        {errors.date && <span className="field-error">{errors.date}</span>}
      </div>

      <div className="form-row type-toggle">
        <button
          type="button"
          className={`toggle-btn ${type === '支出' ? 'active expense' : ''}`}
          onClick={() => handleTypeChange('支出')}
        >
          支出
        </button>
        <button
          type="button"
          className={`toggle-btn ${type === '収入' ? 'active income' : ''}`}
          onClick={() => handleTypeChange('収入')}
        >
          収入
        </button>
      </div>

      <div className="form-row">
        <label>
          カテゴリ
          <div className="category-select-row">
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button
              type="button"
              className="add-cat-toggle"
              onClick={() => { setShowNewCat(!showNewCat); setCatError(''); }}
              title="カテゴリを追加"
            >
              +
            </button>
          </div>
        </label>
        {showNewCat && (
          <div className="new-cat-row">
            <input
              type="text"
              placeholder="新しいカテゴリ名"
              value={newCatName}
              onChange={(e) => { setNewCatName(e.target.value); setCatError(''); }}
            />
            <button type="button" className="new-cat-btn" onClick={handleAddCategory}>追加</button>
            {catError && <span className="field-error">{catError}</span>}
          </div>
        )}
      </div>

      <div className="form-row">
        <label>
          金額
          <input
            type="number"
            min="1"
            step="1"
            placeholder="0"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); setErrors((prev) => ({ ...prev, amount: undefined })); }}
            required
          />
        </label>
        {errors.amount && <span className="field-error">{errors.amount}</span>}
      </div>

      <div className="form-row">
        <label>
          メモ
          <input
            type="text"
            placeholder="任意"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="submit-btn">
          {editTarget ? '更新' : '登録'}
        </button>
        {editTarget && (
          <button type="button" className="cancel-btn" onClick={handleCancel}>
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
