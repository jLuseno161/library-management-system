import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const { user } = useAuth();

  return (
    <section>
      <h1>My reading list</h1>
      {!user && (
        <p className="notice">
          You're browsing as a guest. <Link to="/login">Log in</Link> and this list will be
          saved to your account.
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
          <button type="button" className="btn btn-outline" onClick={clearList}>
            Clear list
          </button>
        </>
      )}
    </section>
  );
}