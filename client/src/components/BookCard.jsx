import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";
import BookCover from "./BookCover.jsx";

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();

  const isSaved = books.some((savedBook) => savedBook.id === book.id);

  const available = Number(book.availableCopies) || 0;
  const total = Number(book.totalCopies) || 0;

  function handleReadingListClick(e) {
    e.preventDefault(); // Prevents the card's link from triggering
    if (isSaved) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <BookCover book={book} />

      <div className="book-card-content">
        <span className="book-genre">{book.genre?.name ?? "General"}</span>

        <h3>{book.title}</h3>

        <p className="book-author">By {book.author}</p>

        <div className="book-availability">
          <span
            className={`availability-dot ${
              available > 0 ? "available" : "unavailable"
            }`}
          />
          <span>
            {available} of {total} copies available
          </span>
        </div>

        <span className="book-details-link">View book details →</span>
      </div>

      <div className="book-card-actions">
        <button
          type="button"
          className={`reading-list-button ${isSaved ? "saved" : ""}`}
          onClick={handleReadingListClick}
          aria-pressed={isSaved}
        >
          {isSaved ? "Saved" : "Add to reading list"}
        </button>
      </div>
    </Link>
  );
}
