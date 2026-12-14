import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import BookCard from '../components/BookCard.jsx';
import SortToggle from '../components/SortToggle.jsx';
import { sortBooks } from '../utils/sorting.js';

export default function ReadingListPage() {
  const { books, clearList } = useReadingList();
  const [sortMode, setSortMode] = useState('title');
  const sortedBooks = sortBooks(books, sortMode);

  return (
    <main className="reading-list-page">
      <section className="reading-list-header">
        <span className="section-label">YOUR PERSONAL COLLECTION</span>
        <h1>My Reading List</h1>
        <p>
          Keep track of the books you want to read next.
          Your saved books will be here whenever you return.
        </p>
      </section>

      {books.length === 0 ? (
        <section className="reading-list-empty">
          <div className="empty-list-icon" aria-hidden="true">
            📚
          </div>
          <h2>Your reading list is empty</h2>
          <p>
            You haven't saved any books yet. Explore the catalogue
            and add books you'd like to read.
          </p>
          <Link to="/" className="primary-button">
            Explore the catalogue
          </Link>
        </section>
      ) : (
        <section className="reading-list-content">
          <div className="reading-list-toolbar">
            <div>
              <h2>Your saved books</h2>
              <p>
                {books.length} {books.length === 1 ? 'book' : 'books'} saved
              </p>
            </div>

            <div className="reading-list-actions">
              <SortToggle
                value={sortMode}
                onChange={setSortMode}
                label="Sort books by"
              />
              <button
                type="button"
                className="clear-list-button"
                onClick={clearList}
              >
                Clear reading list
              </button>
            </div>
          </div>

          <div className="book-grid">
            {sortedBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}