export default function SortToggle({ value, onChange, label = 'Sort by' }) {
  return (
    <div className="genre-filter sort-toggle">
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="title">Title (A to Z)</option>
        <option value="date">Date (newest first)</option>
      </select>
    </div>
  );
}
