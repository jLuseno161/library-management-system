import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authFetch } from '../authFetch.js';

const STATUSES = ['', 'PENDING', 'APPROVED', 'REJECTED', 'RETURNED'];
const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '-');
// Date input value (YYYY-MM-DD) -> ISO at local noon, so the calendar day stays the same
const toIso = (v) => new Date(`${v}T12:00:00`).toISOString();

export default function AdminBorrowRequestsPage() {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [dates, setDates] = useState({}); // optional due/return date per row
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    authFetch(`/borrow-requests${filter ? `?status=${filter}` : ''}`, token)
      .then(setRequests)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filter, token]);

  const changeStatus = async (request, status) => {
    setError(null);
    const body = { status };
    const date = dates[request.id];
    if (date && status === 'APPROVED') body.dueDate = toIso(date);
    if (date && status === 'RETURNED') body.returnedAt = toIso(date);

    try {
      const updated = await authFetch(`/borrow-requests/${request.id}`, token, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      setRequests((list) => list.map((r) => (r.id === updated.id ? updated : r)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h1>Borrow requests</h1>
      <div className="filters">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s || 'All statuses'}</option>
          ))}
        </select>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? (
        <p className="state">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="state">No requests found.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Patron</th><th>Book</th><th>Status</th><th>Due</th><th>Returned</th><th>Fine</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.user.name}<br /><span className="muted small">{r.user.email}</span></td>
                  <td>{r.book.title}</td>
                  <td>{r.status}</td>
                  <td>{fmt(r.dueDate)}</td>
                  <td>{fmt(r.returnedAt)}</td>
                  <td>{r.fineAmount}</td>
                  <td className="row-actions">
                    {(r.status === 'PENDING' || r.status === 'APPROVED') && (
                      <input
                        type="date"
                        title={r.status === 'PENDING' ? 'Optional due date' : 'Optional return date'}
                        value={dates[r.id] || ''}
                        onChange={(e) => setDates({ ...dates, [r.id]: e.target.value })}
                      />
                    )}
                    {r.status === 'PENDING' && (
                      <>
                        <button className="btn" onClick={() => changeStatus(r, 'APPROVED')}>Approve</button>
                        <button className="btn btn-outline" onClick={() => changeStatus(r, 'REJECTED')}>Reject</button>
                      </>
                    )}
                    {r.status === 'APPROVED' && (
                      <button className="btn" onClick={() => changeStatus(r, 'RETURNED')}>Mark returned</button>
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