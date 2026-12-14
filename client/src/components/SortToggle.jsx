export default function SortToggle({ value, onChange, label = 'Sort by' }) {
  return (
    <div className="genre-filter sort-toggle">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="title">Sort by: Title (A to Z)</option>
        <option value="date">Sort by: Date (newest first)</option>
      </select>
    </div>
  );
}
