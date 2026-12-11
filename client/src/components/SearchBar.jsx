import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, delay = 400 }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    // wait for a pause in typing, then report upward
    const timer = setTimeout(() => onSearch(value), delay);
    // cleanup cancels the previous timer on every keystroke
    return () => clearTimeout(timer);
  }, [value, delay, onSearch]);

  return (
    <input
      id="catalogue-search"
      name="q"
      autoComplete="off"
      className="search-input"
      aria-label='Search by title or author'
      type="search"
      placeholder="Search by title or author"
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}
