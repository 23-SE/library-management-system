
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();

  const [coverUrl, setCoverUrl] = useState(null);
  const [coverFailed, setCoverFailed] = useState(false);

  const isSaved = books.some(
    (savedBook) => savedBook.id === book.id
  );

  const available = Number(book.availableCopies) || 0;
  const total = Number(book.totalCopies) || 0;
  const initial = book.title?.charAt(0)?.toUpperCase() || 'B';

  useEffect(() => {
    let ignore = false;

    const params = new URLSearchParams({
      title: book.title || '',
      author: book.author || '',
      fields: 'cover_i',
      limit: '1',
    });

    fetch(`https://openlibrary.org/search.json?${params}`)
      .then((res) => {
        if (!res.ok) throw new Error('Cover search failed');
        return res.json();
      })
      .then((data) => {
        const coverId = data.docs?.[0]?.cover_i;

        if (!ignore && coverId) {
          setCoverUrl(
            `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
          );
        }
      })
      .catch(() => {
        if (!ignore) setCoverFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, [book.title, book.author]);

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
          className={`reading-list-button ${
            isSaved ? 'saved' : ''
          }`}
          onClick={handleReadingListClick}
          aria-pressed={isSaved}
        >
          {isSaved ? '✓ Saved to reading list' : '+ Add to reading list'}
        </button>
      </div>
    </article>
  );
}
