import { useEffect, useState } from 'react';
import { getAllRequests, updateRequestStatus, formatDate } from '../api/borrow.js';

const ACTIONS = {
  REQUESTED: [
    ['APPROVED', 'Approve', 'btn-primary'],
    ['CANCELLED', 'Reject', 'btn-danger'],
  ],
  APPROVED: [
    ['BORROWED', 'Mark borrowed', 'btn-primary'],
    ['CANCELLED', 'Cancel', 'btn-danger'],
  ],
  BORROWED: [
    ['RETURNED', 'Mark returned', 'btn-primary'],
    ['OVERDUE', 'Mark overdue', 'btn-secondary'],
  ],
  OVERDUE: [
    ['RETURNED', 'Mark returned', 'btn-primary'],
  ],
  RETURNED: [],
  CANCELLED: [],
};

export default function LibrarianRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  function load() {
    return getAllRequests()
      .then(setRequests)
      .catch((err) =>
        setError(err.status === 403 ? 'This page is for librarians only.' : err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function act(id, status) {
    setBusyId(id);
    setError('');
    try {
      await updateRequestStatus(id, status);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <main><p>Loading requests...</p></main>;

  return (
    <main className="requests-page">
      <h1>Manage borrow requests</h1>
      {error && <p className="error">{error}</p>}
      {requests.length === 0 ? (
        !error && <p>No borrow requests yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="requests-table">
            <thead>
              <tr><th>Reader</th><th>Book</th><th>Status</th><th>Requested</th><th>Due</th><th>Fine</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.user?.name}<br /><small>{r.user?.email}</small></td>
                  <td>{r.bookTitle}<br /><small>{r.bookAuthor}</small></td>
                  <td><span className={`status status-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{formatDate(r.requestDate)}</td>
                  <td>{formatDate(r.dueDate)}</td>
                  <td>{r.fineAmount > 0 ? r.fineAmount.toFixed(2) : '-'}</td>
                  <td className="request-actions">
                    {ACTIONS[r.status].map(([status, label, variant]) => (
                      <button
                        key={status}
                        type="button"
                        className={`btn ${variant} btn-sm`}
                        disabled={busyId === r.id}
                        onClick={() => act(r.id, status)}
                      >
                        {label}
                      </button>
                    ))}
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