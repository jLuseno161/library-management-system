import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authFetch } from '../authFetch.js';

export default function AdminBookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    authFetch('/bookings', token)
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const cancel = async (id) => {
    setError(null);
    try {
      const updated = await authFetch(`/bookings/${id}/cancel`, token, { method: 'PATCH' });
      setBookings((list) => list.map((b) => (b.id === updated.id ? updated : b)));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="state">Loading...</p>;

  return (
    <section>
      <h1>Space bookings</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {bookings.length === 0 ? (
        <p className="state">No bookings yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Space</th><th>Patron</th><th>Start</th><th>End</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.space.name}</td>
                  <td>{b.user.name}</td>
                  <td>{new Date(b.startTime).toLocaleString()}</td>
                  <td>{new Date(b.endTime).toLocaleTimeString()}</td>
                  <td>{b.status}</td>
                  <td>
                    {b.status === 'CONFIRMED' && (
                      <button className="btn btn-outline" onClick={() => cancel(b.id)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}