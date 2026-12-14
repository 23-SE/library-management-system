import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import BookCover from './BookCover.jsx';

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();

  const isSaved = books.some(
    (savedBook) => savedBook.id === book.id
  );

  const available = Number(book.availableCopies) || 0;
  const total = Number(book.totalCopies) || 0;

  function handleReadingListClick() {
    if (isSaved) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <div
      className="book-card"
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        border: "1px solid #ccc",
        padding: "1rem",
        borderRadius: "8px",
        background: "white",
      }}
    >
      <div>
        <BookCover book={book} />
        <h3 style={{ marginTop: "10px", marginBottom: "5px" }}>{book.title}</h3>
        <p style={{ margin: "0 0 5px 0", color: "#555" }}>
          <strong>Author:</strong> {book.author}
        </p>
      </div>
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginTop: "15px",
          alignItems: "center",
        }}
      >
        <Link
          to={`/books/${book.id}`}
          style={{ color: "blue", textDecoration: "underline" }}
        >
          View Details
        </Link>
        <button
          onClick={handleReadingListClick}
          disabled={isSaved}
          style={{
            cursor: isSaved ? "not-allowed" : "pointer",
            padding: "0.4rem 0.8rem",
          }}
        >
          {isSaved ? "Added ✓" : "Add to List"}
        </button>
      </div>
    </div>
  );
}