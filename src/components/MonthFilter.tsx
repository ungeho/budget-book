interface Props {
  months: string[];
  selected: string;
  onChange: (month: string) => void;
}

export default function MonthFilter({ months, selected, onChange }: Props) {
  return (
    <div className="month-filter">
      <select value={selected} onChange={(e) => onChange(e.target.value)}>
        <option value="">すべての月</option>
        {months.map((m) => (
          <option key={m} value={m}>
            {m.replace('-', '年') + '月'}
          </option>
        ))}
      </select>
    </div>
  );
}
