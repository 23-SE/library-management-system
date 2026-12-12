import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext"; // <-- CHANGED to useReadingList
import BookCover from "./BookCover";

export default function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList(); // <-- CHANGED to useReadingList
  const isAdded = readingList.some((b) => b.id === book.id);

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
          onClick={() => dispatch({ type: "ADD_BOOK", payload: book })}
          disabled={isAdded}
          style={{
            cursor: isAdded ? "not-allowed" : "pointer",
            padding: "0.4rem 0.8rem",
          }}
        >
          {isAdded ? "Added ✓" : "Add to List"}
        </button>
      </div>
    </div>
  );
}
