import { useState } from 'react';

// cover from the API, then the ISBN URL, then a letter tile
function coverFor(book) {
  if (book.coverUrl) return book.coverUrl;
  if (book.isbn) {
    return `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`;
  }
  return null;
}

export default function BookCover({ book, className = 'book-cover' }) {
  const url = coverFor(book);
  const [failed, setFailed] = useState(false);
  const initial = book.title?.charAt(0)?.toUpperCase() || 'B';

  return (
    <div className={className}>
      {url && !failed ? (
        <img
          src={url}
          alt={`Cover of ${book.title}`}
          className="book-cover-image"
          loading="lazy"
          onLoad={(e) => {
            // some covers return a 1px placeholder
            if (e.currentTarget.naturalWidth <= 1) setFailed(true);
          }}
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          <span>{initial}</span>
          <small>LIBRARY COLLECTION</small>
        </>
      )}
    </div>
  );
}