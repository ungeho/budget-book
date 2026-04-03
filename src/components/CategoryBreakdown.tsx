import type { CategorySummary } from '../types';

interface Props {
  categories: CategorySummary[];
}

const HIGH_RATIO_THRESHOLD = 0.3;

export default function CategoryBreakdown({ categories }: Props) {
  if (categories.length === 0) return null;

  const max = categories[0]?.total ?? 0;

  return (
    <div className="category-breakdown">
      <h3>カテゴリ別支出</h3>
      <ul>
        {categories.map(({ category, total, ratio }) => {
          const isHigh = ratio >= HIGH_RATIO_THRESHOLD;
          return (
            <li key={category} className={isHigh ? 'cat-high' : ''}>
              <div className="cat-row">
                <span className="cat-name">
                  {category}
                  {isHigh && <span className="cat-warning" title="支出の30%以上を占めています">!</span>}
                </span>
                <span className="cat-amount-group">
                  <span className="cat-ratio">{(ratio * 100).toFixed(0)}%</span>
                  <span className="cat-amount">¥{total.toLocaleString('ja-JP')}</span>
                </span>
              </div>
              <div className="cat-bar-bg">
                <div
                  className={`cat-bar ${isHigh ? 'cat-bar-high' : ''}`}
                  style={{ width: `${max > 0 ? (total / max) * 100 : 0}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
