import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getToken } from '../auth';
import { requestBorrow } from '../api/borrow.js';

export default function BorrowButton({ bookId, available }) {
  const [state, setState] = useState('idle'); // idle | sending | done
  const [message, setMessage] = useState('');

  if (!getToken()) {
    return <p><Link to="/login">Log in</Link> to request this book.</p>;
  }

  async function handleClick() {
    setState('sending');
    setMessage('');

    try {
      await requestBorrow(bookId);
      setState('done');
      setMessage('Request sent. A librarian will review it.');
    } catch (err) {
      setState('idle');
      setMessage(err.message);
    }
  }

  const label =
    available <= 0 ? 'No copies available'
    : state === 'sending' ? 'Sending...'
    : state === 'done' ? 'Requested'
    : 'Request to borrow';

  return (
    <div className="borrow-box">
      <button
        type="button"
        className="btn btn-primary"
        onClick={handleClick}
        disabled={state !== 'idle' || available <= 0}
      >
        {label}
      </button>
      {message && (
        <p
          role={state === 'done' ? 'status' : 'alert'}
          aria-live={state === 'done' ? 'polite' : 'assertive'}
          className={state === 'done' ? 'success' : 'error'}
        >
          {message}
        </p>
      )}
      {state === 'done' && <Link to="/my-requests">View my requests</Link>}
    </div>
  );
}