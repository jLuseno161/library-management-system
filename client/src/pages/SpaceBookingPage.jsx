import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authFetch } from '../authFetch.js';

const API = import.meta.env.VITE_API_URL;
const EMPTY = { spaceId: '', date: '', startTime: '', endTime: '' };

// Today as YYYY-MM-DD in local time, the earliest bookable date.
const today = () => new Date().toLocaleDateString('en-CA');

export default function SpaceBookingPage() {
  const { user, token } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [confirmed, setConfirmed] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API}/spaces`)
      .then((res) => (res.ok ? res.json() : []))
      .then(setSpaces)
      .catch(() => setSpaces([]));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setConfirmed(null);

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      return setError('Please fill in every field.');
    }
    if (form.endTime <= form.startTime) return setError('End time must be after start time.');

    setSubmitting(true);
    try {
      // Combine the local date and time, then send as an ISO timestamp.
      const booking = await authFetch('/bookings', token, {
        method: 'POST',
        body: JSON.stringify({
          spaceId: Number(form.spaceId),
          startTime: new Date(`${form.date}T${form.startTime}`).toISOString(),
          endTime: new Date(`${form.date}T${form.endTime}`).toISOString(),
        }),
      });
      setConfirmed(booking);
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="form-card">
      <h1>Book a space</h1>
      <p className="muted">Booking as {user?.name}</p>

      {confirmed && (
        <div className="notice" role="status">
          <strong>Booked: {confirmed.space.name}</strong>
          <p>
            {new Date(confirmed.startTime).toLocaleString()} to{' '}
            {new Date(confirmed.endTime).toLocaleTimeString()}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label className="field">
          Space
          <select name="spaceId" value={form.spaceId} onChange={handleChange} required>
            <option value="">Select a space...</option>
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (seats {s.capacity})
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Date
          <input type="date" name="date" value={form.date} min={today()} onChange={handleChange} required />
        </label>
        <div className="field-row">
          <label className="field">
            Start time
            <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
          </label>
          <label className="field">
            End time
            <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
          </label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? 'Booking...' : 'Request booking'}
        </button>
      </form>
    </section>
  );
}