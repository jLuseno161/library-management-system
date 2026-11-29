import { useEffect, useState } from 'react';
import BookCard from './BookCard.jsx';

const API = import.meta.env.VITE_API_URL;
const SKELETON_COUNT = 8;

export default function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    params.set('limit', '50');
    if (search) params.set('search', search);
    if (genreId) params.set('genreId', genreId);
    if (sortBy) params.set('sortBy', sortBy);

    setLoading(true);
    setError(null);

    fetch(`${API}/books?${params}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((data) => setBooks(Array.isArray(data) ? data : (data.data ?? [])))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, genreId, sortBy]);

  if (loading) {
    return (
      <div className="book-grid" aria-busy="true" aria-label="Loading books">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <div key={i} className="book-card skeleton" />
        ))}
      </div>
    );
  }
  // if (loading) return <p className="state">Loading books...</p>;
  
  if (error) return <p className="state error">Could not load books: {error}</p>;
  if (books.length === 0) return <p className="state">No books match your search.</p>;

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}