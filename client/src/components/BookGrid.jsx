import { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from './BookCard';

export default function BookGrid({ search, genreId }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    const controller = new AbortController();
    
    const fetchBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (genreId) params.append('genreId', genreId);

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/books?${params.toString()}`,
          { signal: controller.signal }
        );
        setBooks(res.data);
      } catch (err) {
        if (err.name !== 'CanceledError') {
          setError('Failed to load books. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBooks();

    return () => controller.abort(); // Cancel request if props change
  }, [search, genreId]);

  if (loading) {
    return (
      <div className="book-grid" aria-busy="true" aria-label="Loading books">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton-card" />
        ))}
      </div>
    );
  }

  if (error) return <p className="error-text">{error}</p>;
  if (books.length === 0) return <p className="empty-text">No books found matching your criteria.</p>;

  // Safe sorting
  const sortedBooks = [...books].sort((a, b) => {
    if (sortBy === 'title') {
      return String(a.title ?? '').localeCompare(String(b.title ?? ''), undefined, { sensitivity: 'base' });
    }
    if (sortBy === 'author') {
      return String(a.author ?? '').localeCompare(String(b.author ?? ''), undefined, { sensitivity: 'base' });
    }
    return 0;
  });

  return (
    <div>
      <div className="sort-container">
        <label htmlFor="sort-select" className="sort-label">Sort by:</label>
        <select 
          id="sort-select"
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
          className="sort-select"
        >
          <option value="title">Title</option>
          <option value="author">Author</option>
        </select>
      </div>

      <div className="book-grid">
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}