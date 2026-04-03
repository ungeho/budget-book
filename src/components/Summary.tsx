import type { MonthlySummary } from '../types';

interface Props {
  summary: MonthlySummary;
  subscriptionCost: number;
}

function formatYen(n: number): string {
  return n.toLocaleString('ja-JP');
}

export default function Summary({ summary, subscriptionCost }: Props) {
  const { totalIncome, totalExpense, balance } = summary;
  return (
    <div className="summary">
      <div className="summary-item income">
        <span className="summary-label">収入</span>
        <span className="summary-value">¥{formatYen(totalIncome)}</span>
      </div>
      <div className="summary-item expense">
        <span className="summary-label">支出</span>
        <span className="summary-value">¥{formatYen(totalExpense)}</span>
      </div>
      <div className={`summary-item ${balance >= 0 ? 'positive' : 'negative'}`}>
        <span className="summary-label">収支</span>
        <span className="summary-value">¥{formatYen(balance)}</span>
      </div>
      {subscriptionCost > 0 && (
        <div className="summary-item sub-cost">
          <span className="summary-label">サブスク月額</span>
          <span className="summary-value">¥{formatYen(subscriptionCost)}</span>
        </div>
      )}
    </div>
  );
}
