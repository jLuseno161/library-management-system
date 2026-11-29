import ReadingListButton from '../components/ReadingListButton.jsx';
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`${API}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) throw new Error("Book not found");
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then(setBook)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  return (
    <section>
      <Link to="/">&larr; Back to catalog</Link>
      {loading && <p className="state">Loading...</p>}
      {error && <p className="state error">{error}</p>}
      {book && (
        <article className="detail">
          <h1>{book.title}</h1>
          <p className="author">by {book.author}</p>
          <dl>
            <dt>Genre</dt>
            <dd>{book.genre?.name ?? "Unknown"}</dd>
            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt>Copies</dt>
            <dd>{book.totalCopies}</dd>
            {book.publishedYear && (
              <>
                <dt>Published</dt>
                <dd>{book.publishedYear}</dd>
              </>
            )}
          </dl>
          <ReadingListButton book={book} />
        </article>
      )}
    </section>
  );
}
