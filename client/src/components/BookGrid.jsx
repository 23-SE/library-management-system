import { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from './BookCard';

export default function BookGrid({ search, genreId }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('title'); // Stretch Goal: Sort Control

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        // Build query string based on props
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (genreId) params.append('genreId', genreId);

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/books?${params.toString()}`);
        setBooks(res.data);
      } catch (err) {
        setError('Failed to load books. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [search, genreId]);

  // Stretch Goal: Skeleton Loading UI
  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{ height: '150px', backgroundColor: '#e0e0e0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
        ))}
      </div>
    );
  }

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (books.length === 0) return <p>No books found matching your criteria.</p>;

  // Stretch Goal: Sort logic
  const sortedBooks = [...books].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'author') return a.author.localeCompare(b.author);
    return 0;
  });

  return (
    <div>
      {/* Stretch Goal: Sort Control */}
      <div style={{ marginBottom: '1rem' }}>
        <label>Sort by: </label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="title">Title</option>
          <option value="author">Author</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}
