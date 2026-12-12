import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BorrowButton from "../components/BorrowButton";
import BookCover from "../components/BookCover";

const API = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [reviewData, setReviewData] = useState({
    averageRating: 0,
    totalReviews: 0,
    reviews: [],
  });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    let ignore = false;

    fetch(`${API}/books/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            res.status === 404 ? "Book not found" : "Failed to load book",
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

  useEffect(() => {
    let ignore = false;

    fetch(`${API}/books/${id}/reviews`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load reviews");
        return res.json();
      })
      .then((data) => {
        if (!ignore) setReviewData(data);
      })
      .catch((err) => {
        if (!ignore) setReviewError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMessage("");
    setReviewError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${API}/books/${id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, comment }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Failed to submit review",
        );
      }

      setReviewMessage("Your review has been submitted successfully!");
      setComment("");
      setRating(5);

      const updated = await fetch(`${API}/books/${id}/reviews`);
      if (updated.ok) {
        setReviewData(await updated.json());
      }
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <main>
        <p>Loading book details...</p>
      </main>
    );
  if (error)
    return (
      <main>
        <p className="error">{error}</p>
      </main>
    );
  if (!book)
    return (
      <main>
        <p>Book not found.</p>
      </main>
    );

  return (
    <main className="detail-page">
      <Link to="/" className="back-link">
        ← Back to catalogue
      </Link>

      <div className="detail-layout">
        {/* Updated to use the new BookCover component */}
        <div
          className="detail-cover"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{ width: "100%", maxWidth: "300px", marginBottom: "1rem" }}
          >
            <BookCover
              book={book}
              style={{ height: "400px", width: "100%", objectFit: "cover" }}
            />
          </div>
          <small>LIBRARY COLLECTION</small>
        </div>

        <section className="book-detail">
          <span className="section-label">
            {book.genre?.name || "GENERAL COLLECTION"}
          </span>

          <h1>{book.title}</h1>

          <p className="detail-author">Written by {book.author}</p>

          <div className="detail-information">
            <div>
              <span>ISBN</span>
              <strong>{book.isbn || "Not available"}</strong>
            </div>

            <div>
              <span>Genre</span>
              <strong>{book.genre?.name || "Not specified"}</strong>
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
              ? "This book is currently available in the library."
              : "This book is currently unavailable."}
          </p>
          <BorrowButton
            bookId={book.id}
            available={Number(book.availableCopies)}
          />
        </section>
      </div>

      <section className="reviews-section">
        <h2>Reader Reviews & Ratings</h2>

        <div className="review-summary">
          <strong>{Number(reviewData.averageRating).toFixed(1)} / 5</strong>
          <span>
            {"★".repeat(Math.round(reviewData.averageRating))}
            {"☆".repeat(5 - Math.round(reviewData.averageRating))}
          </span>
          <p>
            Based on {reviewData.totalReviews}{" "}
            {reviewData.totalReviews === 1 ? "review" : "reviews"}
          </p>
        </div>

        {token ? (
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <h3>Write a review</h3>

            <label htmlFor="rating">Your rating</label>
            <select
              id="rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Very good</option>
              <option value={3}>3 - Good</option>
              <option value={2}>2 - Fair</option>
              <option value={1}>1 - Poor</option>
            </select>

            <label htmlFor="comment">Your comments</label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this book..."
              maxLength={1000}
              rows={4}
            />

            {reviewMessage && <p className="success">{reviewMessage}</p>}

            {reviewError && <p className="error">{reviewError}</p>}

            <button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit review"}
            </button>
          </form>
        ) : (
          <p>
            <Link to="/login">Log in</Link> to rate and review this book.
          </p>
        )}

        <div className="review-list">
          <h3>What readers say</h3>

          {reviewError && <p className="error">{reviewError}</p>}

          {reviewData.reviews.length === 0 ? (
            <p>No reviews yet. Be the first to review this book!</p>
          ) : (
            reviewData.reviews.map((review) => (
              <article className="review-card" key={review.id}>
                <div className="review-card-header">
                  <strong>{review.user.name}</strong>
                  <span>
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                </div>

                <p>{review.comment || "No written comment."}</p>

                <small>{new Date(review.createdAt).toLocaleDateString()}</small>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
