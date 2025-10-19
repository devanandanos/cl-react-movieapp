import React, { useState, useEffect } from 'react';

const API_KEY = "fbe01fa6"; // Your OMDB API key
const API_URL = `https://www.omdbapi.com/`;

function useDebounced(value, delay = 400) {
  const [deb, setDeb] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDeb(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return deb;
}

export default function App() {
  const [query, setQuery] = useState('');
  const debQuery = useDebounced(query, 500);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!debQuery) {
      setMovies([]);
      setError(null);
      return;
    }
    setLoading(true);
    fetch(`${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(debQuery)}`)
      .then(res => res.json())
      .then(data => {
        if (data.Response === 'True') {
          setMovies(data.Search);
          setError(null);
        } else {
          setMovies([]);
          setError(data.Error);
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [debQuery]);

  function fetchDetails(imdbID) {
    setLoading(true);
    fetch(`${API_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`)
      .then(res => res.json())
      .then(data => setSelected(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* Centered header and search bar */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1>Movie Search</h1>
        <input
          placeholder="Search movies..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          style={{ width: '300px', padding: '8px', marginTop: '10px' }}
        />
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <div>
          {movies.map(m => (
            <div
              key={m.imdbID}
              onClick={() => fetchDetails(m.imdbID)}
              style={{ cursor: 'pointer', marginBottom: '10px' }}
            >
              <img
                src={m.Poster !== 'N/A' ? m.Poster : 'https://via.placeholder.com/60x90'}
                alt={m.Title}
                width="60"
              />
              <span> {m.Title} ({m.Year})</span>
            </div>
          ))}
        </div>

        <div>
          {selected && (
            <div>
              <h2>{selected.Title} ({selected.Year})</h2>
              <img
                src={selected.Poster !== 'N/A' ? selected.Poster : 'https://via.placeholder.com/150x225'}
                alt={selected.Title}
              />
              <p>{selected.Plot}</p>
              <p>Genre: {selected.Genre}</p>
              <p>Director: {selected.Director}</p>
              <p>Actors: {selected.Actors}</p>
              <p>IMDB Rating: {selected.imdbRating}</p>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
