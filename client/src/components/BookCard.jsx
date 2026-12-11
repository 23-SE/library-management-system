import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export function coverFor(book) {
  if (book.coverUrl) return book.coverUrl;
  if (book.isbn) {
    const cleanIsbn = book.isbn.replace(/[^0-9X]/gi, '');
    return `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(cleanIsbn)}-M.jpg?default=false`;
  }
  return null;
}

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();
  const [coverFailed, setCoverFailed] = useState(false);

  const coverUrl = coverFor(book);
  const isSaved = books.some((savedBook) => savedBook.id === book.id);
  const available = Number(book.availableCopies) || 0;
  const total = Number(book.totalCopies) || 0;
  const initial = book.title?.charAt(0)?.toUpperCase() || 'B';

  function handleReadingListClick() {
    if (isSaved) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <article className="book-card">
      <Link
        to={`/books/${book.id}`}
        className="book-card-details"
        aria-label={`View details for ${book.title}`}
      >
        <div className="book-cover">
          {coverUrl && !coverFailed ? (
            <img
              src={coverUrl}
              alt={`Cover of ${book.title}`}
              className="book-cover-image"
              onLoad={(e) => {
                if (e.currentTarget.naturalWidth <= 1) {
                  setCoverFailed(true);
                }
              }}
              onError={() => setCoverFailed(true)}
            />
          ) : (
            <>
              <span>{initial}</span>
              <small>LIBRARY COLLECTION</small>
            </>
          )}
        </div>

        <div className="book-card-content">
          <span className="book-genre">
            {book.genre?.name ?? 'General'}
          </span>

          <h3>{book.title}</h3>

          <p className="book-author">
            By {book.author}
          </p>

          <div className="book-availability">
            <span
              className={`availability-dot ${
                available > 0 ? 'available' : 'unavailable'
              }`}
            />
            <span>
              {available} of {total} copies available
            </span>
          </div>

          <span className="book-details-link">
            View book details →
          </span>
        </div>
      </Link>

      <div className="book-card-actions">
        <button
          type="button"
          className={`reading-list-button ${isSaved ? 'saved' : ''}`}
          onClick={handleReadingListClick}
          aria-pressed={isSaved}
        >
          {isSaved ? '✓ Saved to reading list' : '+ Add to reading list'}
        </button>
      </div>
    </article>
  );
}