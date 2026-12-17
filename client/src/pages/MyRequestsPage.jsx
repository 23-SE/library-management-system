import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyRequests, formatDate } from '../api/borrow.js';
import SortToggle from '../components/SortToggle.jsx';
import { sortRequests } from '../utils/sorting.js';

export default function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [sortMode, setSortMode] = useState('title');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyRequests()
      .then(setRequests)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const sortedRequests = sortRequests(requests, sortMode);

  if (loading) return <main><p>Loading your requests...</p></main>;

  return (
    <main className="requests-page">
      <div className="requests-toolbar">
        <h1>My borrow requests</h1>
        <SortToggle
          value={sortMode}
          onChange={setSortMode}
          label="Sort requests by"
        />
      </div>
      {error && <p className="error">{error}</p>}
      {!error && sortedRequests.length === 0 ? (
        <p>You have no requests yet. <Link to="/">Browse the catalogue</Link>.</p>
      ) : (
        <div className="table-wrap">
          <table className="requests-table">
            <thead>
              <tr><th>Book</th><th>Status</th><th>Requested</th><th>Due</th><th>Returned</th><th>Fine</th></tr>
            </thead>
            <tbody>
              {sortedRequests.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.bookId ? <Link to={`/books/${r.bookId}`}>{r.bookTitle}</Link> : r.bookTitle}
                    <br /><small>{r.bookAuthor}</small>
                  </td>
                  <td><span className={`status status-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{formatDate(r.requestDate)}</td>
                  <td>{formatDate(r.dueDate)}</td>
                  <td>{formatDate(r.returnDate)}</td>
                  <td>{r.fineAmount > 0 ? r.fineAmount.toFixed(2) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}