import { useState } from "react";

export default function BookCover({ book, style }) {
  const [hasError, setHasError] = useState(false);

  let src = book.coverUrl;
  if (!src && book.isbn) {
    src = `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`;
  }

  // If no source or an error occurred, render the letter tile
  if (!src || hasError) {
    return (
      <div
        style={{
          width: "100%",
          height: "200px",
          backgroundColor: "#e0e0e0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "3rem",
          fontWeight: "bold",
          color: "#555",
          borderRadius: "8px",
          ...style,
        }}
      >
        {book.title ? book.title.charAt(0).toUpperCase() : "?"}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Cover for ${book.title}`}
      onError={() => setHasError(true)}
      style={{
        width: "100%",
        height: "200px",
        objectFit: "cover",
        borderRadius: "8px",
        ...style,
      }}
    />
  );
}
