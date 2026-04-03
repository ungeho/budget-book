import type { CategorySummary } from '../types';

interface Props {
  categories: CategorySummary[];
  totalExpense: number;
}

const COLORS = [
  '#6366f1', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#06b6d4',
  '#84cc16', '#a855f7',
];

export default function DonutChart({ categories, totalExpense }: Props) {
  if (categories.length === 0 || totalExpense === 0) return null;

  const size = 180;
  const strokeWidth = 32;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let accOffset = 0;
  const segments = categories.map((cat, i) => {
    const dashLength = cat.ratio * circumference;
    const dashOffset = -accOffset;
    accOffset += dashLength;
    return {
      ...cat,
      color: COLORS[i % COLORS.length],
      dashLength,
      dashOffset,
    };
  });

  return (
    <div className="donut-chart">
      <h3>支出内訳</h3>
      <div className="donut-wrapper">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {segments.map((seg) => (
            <circle
              key={seg.category}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.dashLength} ${circumference - seg.dashLength}`}
              strokeDashoffset={seg.dashOffset}
              transform={`rotate(-90 ${center} ${center})`}
              className="donut-segment"
            />
          ))}
          <text x={center} y={center - 6} textAnchor="middle" className="donut-center-label">支出合計</text>
          <text x={center} y={center + 14} textAnchor="middle" className="donut-center-value">
            ¥{totalExpense.toLocaleString('ja-JP')}
          </text>
        </svg>
        <ul className="donut-legend">
          {segments.map((seg) => (
            <li key={seg.category}>
              <span className="donut-dot" style={{ background: seg.color }} />
              <span className="donut-label">{seg.category}</span>
              <span className="donut-pct">{(seg.ratio * 100).toFixed(0)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
