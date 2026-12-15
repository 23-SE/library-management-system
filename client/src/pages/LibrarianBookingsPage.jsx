import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export default function LibrarianBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [sortBy, setSortBy] = useState('date');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/bookings`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(
            res.status === 403
              ? 'This page is for librarians only.'
              : body?.message || `Request failed (${res.status})`,
          );
        }
        return body;
      })
      .then((body) => setBookings(Array.isArray(body) ? body : body?.data ?? []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const spaceName = (b) => b.space?.name ?? `Space ${b.spaceId}`;
  const personName = (b) => b.user?.name ?? `User ${b.userId}`;
  const when = (b) => `${b.date} ${b.startTime}`;

  const sorted = [...bookings].sort((a, b) =>
    sortBy === 'space'
      ? spaceName(a).localeCompare(spaceName(b)) || when(a).localeCompare(when(b))
      : when(b).localeCompare(when(a)) || spaceName(a).localeCompare(spaceName(b)),
  );

  if (loading) return <main><p>Loading bookings...</p></main>;

  return (
    <main className="requests-page manage-books">
      <div className="requests-toolbar">
        <div>
          <p className="section-label">STUDY SPACES</p>
          <h1>Manage Bookings</h1>
        </div>

        <div className="genre-filter">
          <select
            aria-label="Sort bookings by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Sort by: Date (newest first)</option>
            <option value="space">Sort by: Space (A to Z)</option>
          </select>
        </div>
      </div>

      {error && <p role="alert" className="error">{error}</p>}

      {!error && sorted.length === 0 ? (
        <p>No space bookings yet.</p>
      ) : (
        <div className="manage-books-table-card">
          <div className="table-wrap">
            <table className="requests-table">
              <thead>
                <tr>
                  <th>Space</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Booked by</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{spaceName(b)}</strong></td>
                    <td>{b.date}</td>
                    <td>{b.startTime} - {b.endTime}</td>
                    <td>
                      {personName(b)}
                      {b.user?.email && <><br /><small>{b.user.email}</small></>}
                    </td>
                    <td>
                      <span className={`status status-${(b.status ?? 'confirmed').toLowerCase()}`}>
                        {b.status ?? 'CONFIRMED'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}