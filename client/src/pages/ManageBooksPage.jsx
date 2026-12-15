import { useEffect, useRef, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const PAGE_SIZE = 10;
const empty = { title: '', author: '', isbn: '', coverUrl: '', totalCopies: 1, genreId: '' };

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return body;
}

export default function ManageBooksPage() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('title');
  const timerRef = useRef(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function flash(message) {
    setNotice(message);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(''), 4000);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function load(targetPage = page, targetSort = sortBy) {
    setLoading(true);
    try {
      const [b, g] = await Promise.all([
        request(`/books?page=${targetPage}&limit=${PAGE_SIZE}&sortBy=${encodeURIComponent(targetSort)}`),
        request('/genres'),
      ]);
      const list = Array.isArray(b) ? b : b.data ?? [];
      setBooks(list);
      setTotal(Array.isArray(b) ? list.length : b.total ?? list.length);
      setGenres(g);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(page, sortBy).catch((err) => setError(err.message));
  }, [page, sortBy]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSortChange(e) {
    setSortBy(e.target.value);
    setPage(1);
  }

  function startEdit(book) {
    setEditingId(book.id);
    setError('');
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn ?? '',
      coverUrl: book.coverUrl ?? '',
      totalCopies: book.totalCopies,
      genreId: book.genreId,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reset() {
    setEditingId(null);
    setForm(empty);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const payload = {
      ...form,
      totalCopies: Number(form.totalCopies),
      genreId: Number(form.genreId),
    };
    const wasEditing = Boolean(editingId);
    try {
      await request(editingId ? `/books/${editingId}` : '/books', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      });
      reset();
      await load(page, sortBy);
      flash(wasEditing ? `Saved changes to "${payload.title}".` : `Added "${payload.title}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(book) {
    if (!window.confirm(`Remove "${book.title}" from the catalogue?`)) return;
    setDeletingId(book.id);
    setError('');
    setNotice('');
    try {
      await request(`/books/${book.id}`, { method: 'DELETE' });
      const nextPage = books.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) setPage(nextPage);
      else await load(nextPage, sortBy);
      flash(`Removed "${book.title}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="requests-page manage-books">
      <div className="manage-books-header">
        <p className="section-label">LIBRARIAN CATALOGUE</p>
        <h1>Manage Books</h1>
      </div>

      {error && <p role="alert" className="error">{error}</p>}
      {notice && <p role="status" className="success">{notice}</p>}

      <form className="manage-books-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit book' : 'Add a book'}</h2>

        <div className="manage-books-grid">
          <label>
            Title
            <input id="book-title" name="title" value={form.title} autoComplete="off" onChange={handleChange} placeholder="e.g. Clean Code" required />
          </label>

          <label>
            Author
            <input id="book-author" name="author" value={form.author} autoComplete="off" onChange={handleChange} placeholder="e.g. Robert C. Martin" required />
          </label>

          <label>
            ISBN
            <input id="book-isbn" name="isbn" value={form.isbn} autoComplete="off" onChange={handleChange} placeholder="10 or 13 digits" required />
          </label>

          <label>
            Genre
            <select id="book-genre" name="genreId" value={form.genreId} onChange={handleChange} required>
              <option value="">Select genre</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </label>

          <label>
            Total copies
            <input id="book-total-copies" name="totalCopies" type="number" min="1" value={form.totalCopies} onChange={handleChange} required />
          </label>

          <label>
            Cover URL (optional)
            <input id="book-cover-url" name="coverUrl" value={form.coverUrl} onChange={handleChange} placeholder="https://..." />
          </label>
        </div>

        <div className="manage-books-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add book'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="manage-books-table-card">
        <div className="manage-books-toolbar">
          <span className="pagination-summary">{total} books in catalogue</span>
          <select aria-label="Sort books" value={sortBy} onChange={handleSortChange}>
            <option value="title">Sort by: Title (A to Z)</option>
            <option value="author">Sort by: Author (A to Z)</option>
          </select>
        </div>

        {loading ? (
          <p>Loading books...</p>
        ) : books.length === 0 ? (
          <p>No books in the catalogue yet.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="requests-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Genre</th>
                    <th>ISBN</th>
                    <th>Available</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book.id}>
                      <td><strong>{book.title}</strong></td>
                      <td>{book.author}</td>
                      <td><span className="book-genre">{book.genre?.name ?? 'General'}</span></td>
                      <td>{book.isbn}</td>
                      <td>{book.availableCopies} / {book.totalCopies}</td>
                      <td>
                        <div className="request-actions">
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(book)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={deletingId === book.id}
                            onClick={() => handleDelete(book)}
                          >
                            {deletingId === book.id ? 'Removing...' : 'Remove'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination-bar">
                <span>Page {page} of {totalPages} ({total} books)</span>
                <div className="pagination-controls">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}