import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function Navbar() {
  const { count } = useReadingList();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="site-header">
      <nav className="nav">
        <Link to="/" className="brand">
          Library Catalog
        </Link>
        <div className="nav-links">
          <Link to="/">Browse</Link>
          <Link to="/reading-list">
            Reading List <span className="count-badge">{count}</span>
          </Link>
          <Link to="/book-space">Book a Space</Link>
          {user?.role === "LIBRARIAN" && (
            <>
              <Link to="/admin/borrow-requests">Requests</Link>
              <Link to="/admin/bookings">Bookings</Link>
            </>
          )}
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button type="button" className="link-btn" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
