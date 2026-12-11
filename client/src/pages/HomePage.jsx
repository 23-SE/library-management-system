
import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch(`${API}/genres`)
      .then((res) => {
        if (!res.ok) throw new Error('Could not load genres');
        return res.json();
      })
      .then(setGenres)
      .catch(() => setGenres([]));
  }, []);

  return (
    <main className="catalogue-page">
      <section className="page-header">
        <span className="hero-label">YOUR NEXT CHAPTER STARTS HERE</span>
        <h1>Discover your next favourite book.</h1>
        <p>
          Explore our collection, find something inspiring,
          and save the books you want to read.
        </p>
      </section>

      <section className="catalogue-section">
        <div className="catalogue-heading">
          <div>
            <p className="section-label">EXPLORE THE COLLECTION</p>
            <h2>Our Library Catalogue</h2>
            <p>Find your next great read.</p>
          </div>
        </div>

        <div className="catalogue-controls">
          <div className="search-wrapper">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <SearchBar onSearch={setSearch} />
          </div>

          <div className="genre-filter">
            <select
              id="genre-filter"
              name="genre"
              aria-label="Filter by genre"
              value={genreId}
              onChange={(e) => setGenreId(e.target.value)}
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>

          <div className="genre-filter">
            <select
              id="sort-by"
              name="sort"
              aria-label="Sort books by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="title">Sort by: Title</option>
              <option value="author">Sort by: Author</option>
            </select>
          </div>
        </div>

        <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
      </section>
    </main>
  );
}
