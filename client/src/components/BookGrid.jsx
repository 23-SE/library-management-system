import { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from './BookCard';

export default function BookGrid({ search, genreId, sortBy = 'title' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (genreId) params.append('genreId', genreId);
        params.append('limit', '50');

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/books?${params.toString()}`);
        setBooks(res.data.data ?? []);
      } catch (err) {
        setError('Failed to load books. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [search, genreId]);

  if (loading) {
    return (
      <div className="book-grid">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            style={{
              height: '380px',
              backgroundColor: '#e0e0e0',
              borderRadius: '15px',
              animation: 'pulse 1.5s infinite',
            }}
          />
        ))}
      </div>
    );
  }

  if (error) return <p className="error">{error}</p>;
  if (books.length === 0) return <p>No books found matching your criteria.</p>;

  const sortedBooks = [...books].sort((a, b) => {
    if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
    if (sortBy === 'author') return (a.author || '').localeCompare(b.author || '');
    return 0;
  });

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}