import { useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    fetch(`${API}/genres`)
      .then((res) => res.json())
      .then((data) => setGenres(Array.isArray(data) ? data : (data.data ?? [])))
      .catch(() => setGenres([]));
  }, []);

  return (
    <section>
      <h1>Browse books</h1>
      <div className="filters">
        <SearchBar onSearch={setSearch} />
        <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort books">
          <option value="title">Sort by title</option>
          <option value="author">Sort by author</option>
          <option value="year">Sort by year</option>
        </select>
      </div>
      {/* <BookGrid search={search} genreId={genreId} /> */}
      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </section>
  );
}