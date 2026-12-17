import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { getRole } from '../auth.js';

export default function Navbar() {
  const { books } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  function logout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  const linkClass = ({ isActive }) =>
    `navbar-link${isActive ? ' active' : ''}`;

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          <span className="navbar-icon" aria-hidden="true">S</span>
          <span>SilentSE23 Library<span className="brand-dot">.</span></span>
        </Link>

        <div className="navbar-links">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/reading-list" className={linkClass}>
            Reading List
            <span className="reading-list-count">{books.length}</span>
          </NavLink>

          <NavLink to="/book-space" className={linkClass}>
            Book a Space
          </NavLink>

          {token && (
            <NavLink to="/my-requests" className={linkClass}>My Requests</NavLink>
          )}
          {token && getRole() === 'LIBRARIAN' && (
            <>
              <NavLink to="/librarian" end className={linkClass}>Manage Requests</NavLink>
              <NavLink to="/librarian/books" className={linkClass}>Manage Books</NavLink>
              <NavLink to="/librarian/bookings" className={linkClass}>Manage Bookings</NavLink>
            </>
          )}  
        </div>

        <div className="navbar-actions">
          {token ? (
            <button
              type="button"
              className="navbar-button"
              onClick={logout}
            >
              Logout
            </button>
          ) : (
            <Link to="/login" className="navbar-button">
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
