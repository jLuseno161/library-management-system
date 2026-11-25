import { Link } from "react-router-dom";

export default function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <h3>{book.title}</h3>
      <p className="author">{book.author}</p>
      {book.genre && <span className="tag">{book.genre.name}</span>}
      <span className="status ok">{book.totalCopies} copies</span>
    </Link>
  );
}
