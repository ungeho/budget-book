import type { MonthlyBarData } from '../types';

interface Props {
  data: MonthlyBarData[];
}

export default function MonthlyChart({ data }: Props) {
  if (data.length === 0) return null;

  const maxVal = Math.max(...data.flatMap((d) => [d.income, d.expense]), 1);

  function barHeight(value: number): string {
    return `${Math.max((value / maxVal) * 100, value > 0 ? 2 : 0)}%`;
  }

  return (
    <div className="monthly-chart">
      <h3>月別推移</h3>
      <div className="chart-legend">
        <span className="legend-income">収入</span>
        <span className="legend-expense">支出</span>
      </div>
      <div className="chart-container">
        {data.map((d) => (
          <div key={d.month} className="chart-column">
            <div className="chart-bars">
              <div className="chart-bar income" style={{ height: barHeight(d.income) }}>
                {d.income > 0 && (
                  <span className="bar-tooltip">¥{d.income.toLocaleString('ja-JP')}</span>
                )}
              </div>
              <div className="chart-bar expense" style={{ height: barHeight(d.expense) }}>
                {d.expense > 0 && (
                  <span className="bar-tooltip">¥{d.expense.toLocaleString('ja-JP')}</span>
                )}
              </div>
            </div>
            <span className="chart-label">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
