import { useEffect, useState } from 'react';
import { getAllRequests, updateRequestStatus, formatDate } from '../api/borrow.js';
import SortToggle from '../components/SortToggle.jsx';
import { sortRequests } from '../utils/sorting.js';

const ACTIONS = {
  REQUESTED: [
    ['APPROVED', 'Approve', 'btn-primary', 'Request approved.'],
    ['CANCELLED', 'Reject', 'btn-danger', 'Request rejected.'],
  ],
  APPROVED: [
    ['BORROWED', 'Mark borrowed', 'btn-primary', 'Book marked as lent.'],
    ['CANCELLED', 'Cancel', 'btn-danger', 'Request cancelled.'],
  ],
  BORROWED: [
    ['RETURNED', 'Mark returned', 'btn-primary', 'Book returned.'],
    ['OVERDUE', 'Mark overdue', 'btn-secondary', 'Request marked overdue.'],
  ],
  OVERDUE: [
    ['RETURNED', 'Mark returned', 'btn-primary', 'Book returned.'],
  ],
  RETURNED: [],
  CANCELLED: [],
};

export default function LibrarianRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [sortMode, setSortMode] = useState('title');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyAction, setBusyAction] = useState(null);
  const [feedback, setFeedback] = useState({});

  async function load() {
    try {
      setRequests(await getAllRequests());
      setError('');
    } catch (err) {
      setError(err.status === 403 ? 'This page is for librarians only.' : err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function act(id, status, successMessage) {
    setBusyAction({ id, status });
    setFeedback((current) => ({ ...current, [id]: null }));
    setError('');
    try {
      await updateRequestStatus(id, status);
      setFeedback((current) => ({
        ...current,
        [id]: { type: 'success', message: successMessage },
      }));
      await load();
    } catch (err) {
      setFeedback((current) => ({
        ...current,
        [id]: { type: 'error', message: err.message },
      }));
    } finally {
      setBusyAction(null);
    }
  }

  const sortedRequests = sortRequests(requests, sortMode);

  if (loading) return <main><p>Loading requests...</p></main>;

  return (
    <main className="requests-page">
      <div className="requests-toolbar">
        <h1>Manage borrow requests</h1>
        <SortToggle
          value={sortMode}
          onChange={setSortMode}
          label="Sort requests by"
        />
      </div>
      {error && <p className="error">{error}</p>}
      {sortedRequests.length === 0 ? (
        !error && <p>No borrow requests yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="requests-table">
            <thead>
              <tr><th>Reader</th><th>Book</th><th>Status</th><th>Requested</th><th>Due</th><th>Fine</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {sortedRequests.map((r) => (
                <tr key={r.id}>
                  <td>{r.user?.name}<br /><small>{r.user?.email}</small></td>
                  <td>{r.bookTitle}<br /><small>{r.bookAuthor}</small></td>
                  <td><span className={`status status-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{formatDate(r.requestDate)}</td>
                  <td>{formatDate(r.dueDate)}</td>
                  <td>{r.fineAmount > 0 ? r.fineAmount.toFixed(2) : '-'}</td>
                  <td className="request-actions">
                    {ACTIONS[r.status].map(([status, label, variant, successMessage]) => (
                      <button
                        key={status}
                        type="button"
                        className={`btn ${variant} btn-sm`}
                        disabled={busyAction !== null}
                        onClick={() => act(r.id, status, successMessage)}
                      >
                        {busyAction?.id === r.id && busyAction.status === status
                          ? 'Saving...'
                          : label}
                      </button>
                    ))}
                    {feedback[r.id] && (
                      <p
                        role={feedback[r.id].type === 'error' ? 'alert' : 'status'}
                        className={`${feedback[r.id].type} request-feedback`}
                      >
                        {feedback[r.id].message}
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}