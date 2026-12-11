import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { ReadingListContext } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { readingList, dispatch } = useContext(ReadingListContext);
  const isAdded = readingList.some((b) => b.id === book.id);

  return (
    <div className="book-card">
      <div>
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author"><strong>Author:</strong> {book.author}</p>
        <p className="book-genre"><strong>Genre:</strong> {book.genre?.name || 'Unknown'}</p>
      </div>
      
      <div className="book-card-actions">
        <Link to={`/books/${book.id}`} className="view-link">
          View Details
        </Link>
        <button 
          onClick={() => dispatch({ type: 'ADD_BOOK', payload: book })}
          disabled={isAdded}
          className={`add-btn ${isAdded ? 'disabled' : ''}`}
        >
          {isAdded ? 'Added ✓' : 'Add to List'}
        </button>
      </div>
    </div>
  );
}