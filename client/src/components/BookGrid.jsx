import { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from './BookCard';

const PAGE_SIZE = 8;

export default function BookGrid({ search, genreId, sortBy = 'title' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [search, genreId, sortBy]);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (genreId) params.append('genreId', genreId);
        if (sortBy) params.append('sortBy', sortBy);
        params.append('page', String(page));
        params.append('limit', String(PAGE_SIZE));

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/books?${params.toString()}`);
        setBooks(res.data.data ?? []);
        setTotal(res.data.total ?? 0);
      } catch (err) {
        setError('Failed to load books. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [search, genreId, sortBy, page]);

  if (loading) {
    return (
      <div className="book-grid">
        {[...Array(4)].map((_, i) => (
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

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <div className="book-grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination-bar">
          <span>Page {page} of {totalPages}</span>
          <div className="pagination-controls">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}