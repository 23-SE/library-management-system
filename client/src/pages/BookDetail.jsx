
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    fetch(`${API}/books/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            res.status === 404 ? 'Book not found' : 'Failed to load book'
          );
        }
        return res.json();
      })
      .then((json) => {
        if (!ignore) setBook(json);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) return <main><p>Loading book details...</p></main>;
  if (error) return <main><p className="error">{error}</p></main>;
  if (!book) return <main><p>Book not found.</p></main>;

  const initial = book.title?.charAt(0)?.toUpperCase() || 'B';

  return (
    <main className="detail-page">
      <Link to="/" className="back-link">
        ← Back to catalogue
      </Link>

      <div className="detail-layout">
        <div className="detail-cover">
          <span>{initial}</span>
          <small>LIBRARY COLLECTION</small>
        </div>

        <section className="book-detail">
          <span className="section-label">
            {book.genre?.name || 'GENERAL COLLECTION'}
          </span>

          <h1>{book.title}</h1>

          <p className="detail-author">
            Written by {book.author}
          </p>

          <div className="detail-information">
            <div>
              <span>ISBN</span>
              <strong>{book.isbn || 'Not available'}</strong>
            </div>

            <div>
              <span>Genre</span>
              <strong>{book.genre?.name || 'Not specified'}</strong>
            </div>

            <div>
              <span>Total copies</span>
              <strong>{book.totalCopies}</strong>
            </div>

            <div>
              <span>Available copies</span>
              <strong>{book.availableCopies}</strong>
            </div>
          </div>

          <p className="availability-note">
            {Number(book.availableCopies) > 0
              ? 'This book is currently available in the library.'
              : 'This book is currently unavailable.'}
          </p>
        </section>
      </div>
    </main>
  );
}
