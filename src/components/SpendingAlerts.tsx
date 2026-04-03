import type { SpendingAlert } from '../types';

interface Props {
  alerts: SpendingAlert[];
  month: string;
}

export default function SpendingAlerts({ alerts, month }: Props) {
  if (alerts.length === 0) return null;

  const label = month ? month.replace('-', '年') + '月' : '';

  return (
    <div className="spending-alerts">
      <h3>無駄遣い警告</h3>
      <p className="alert-desc">{label}は前月より支出が増えたカテゴリがあります</p>
      <ul>
        {alerts.map((a) => (
          <li key={a.category} className="alert-item">
            <div className="alert-top">
              <span className="alert-cat">{a.category}</span>
              <span className="alert-increase">+{(a.increaseRatio * 100).toFixed(0)}%</span>
            </div>
            <div className="alert-amounts">
              <span>前月 ¥{a.previousAmount.toLocaleString('ja-JP')}</span>
              <span className="alert-arrow">&rarr;</span>
              <span className="alert-current">¥{a.currentAmount.toLocaleString('ja-JP')}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
