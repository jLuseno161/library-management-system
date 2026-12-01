import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { authFetch } from '../authFetch.js';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const { user, token } = useAuth();
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text }

  const handleRequest = async () => {
    setSending(true);
    setStatus(null);
    try {
      await authFetch('/borrow-requests', token, {
        method: 'POST',
        body: JSON.stringify({ bookIds: items.map((b) => b.id) }),
      });
      clearList();
      setStatus({ type: 'success', text: 'Borrow request sent. A librarian will review it.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <section>
      <h1>My reading list</h1>

      {!user && (
        <p className="notice">
          You're browsing as a guest. <Link to="/login">Log in</Link> and this list will be
          saved to your account.
        </p>
      )}
      {status && (
        <p className={status.type === 'error' ? 'form-error' : 'notice'} role="status">
          {status.text}
        </p>
      )}

      {items.length === 0 ? (
        <p className="state">
          Your list is empty. <Link to="/">Browse the catalog</Link> to add books.
        </p>
      ) : (
        <>
          <ul className="list">
            {items.map((book) => (
              <li key={book.id} className="list-item">
                <div>
                  <Link to={`/books/${book.id}`}><strong>{book.title}</strong></Link>
                  <p className="muted">{book.author}</p>
                </div>
                <button type="button" className="btn btn-outline" onClick={() => removeBook(book.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <div className="actions">
            {user ? (
              <button type="button" className="btn" onClick={handleRequest} disabled={sending}>
                {sending ? 'Sending...' : 'Request to borrow'}
              </button>
            ) : (
              <Link to="/login" state={{ from: { pathname: '/reading-list' } }} className="btn">
                Log in to request
              </Link>
            )}
            <button type="button" className="btn btn-outline" onClick={clearList}>
              Clear list
            </button>
          </div>
        </>
      )}
    </section>
  );
}