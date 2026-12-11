import { useState, useEffect } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresError, setGenresError] = useState(false);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/genres`)
      .then((res) => setGenres(res.data))
      .catch((err) => setGenresError(true))
      .finally(() => setGenresLoading(false));
  }, []);

  return (
    <div className="catalog-page">
      <h1>Library Catalog</h1>
      
      <div className="catalog-controls">
        <SearchBar onSearch={setSearchQuery} />
        
        {genresError ? (
          <span className="error-text" style={{ fontSize: '14px' }}>Failed to load genres</span>
        ) : genresLoading ? (
          <span className="loading-text">Loading genres...</span>
        ) : (
          <select 
            value={genreId} 
            onChange={(e) => setGenreId(e.target.value)}
            className="genre-select"
            aria-label="Filter by genre"
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        )}
      </div>

      <BookGrid search={searchQuery} genreId={genreId} />
    </div>
  );
}