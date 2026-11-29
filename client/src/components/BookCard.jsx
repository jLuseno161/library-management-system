import { Link } from 'react-router-dom';
import ReadingListButton from './ReadingListButton.jsx';

export default function BookCard({ book }) {
  return (
    <div className="book-card">
      <Link to={`/books/${book.id}`} className="book-card-link">
        <h3>{book.title}</h3>
        <p className="author">{book.author}</p>
        {book.genre && <span className="tag">{book.genre.name}</span>}
        <span className="status ok">{book.totalCopies} copies</span>
      </Link>
      <ReadingListButton book={book} />
    </div>
  );
}