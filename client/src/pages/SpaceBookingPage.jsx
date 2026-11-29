import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const SPACES = ['Study Room A', 'Study Room B', 'Quiet Zone', 'Computer Lab', 'Meeting Room'];
const EMPTY = { space: '', date: '', startTime: '', endTime: '' };

// Today as YYYY-MM-DD in the local time zone, used as the earliest bookable date.
const today = () => new Date().toLocaleDateString('en-CA');

export default function SpaceBookingPage() {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [confirmed, setConfirmed] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!form.space || !form.date || !form.startTime || !form.endTime) {
      return setError('Please fill in every field.');
    }
    if (form.date < today()) return setError('Choose today or a future date.');
    if (form.endTime <= form.startTime) return setError('End time must be after start time.');

    // TODO: POST this to a bookings endpoint once the API has one.
    setConfirmed(form);
    setForm(EMPTY);
  };

  return (
    <section className="form-card">
      <h1>Book a space</h1>
      <p className="muted">Booking as {user?.name}</p>

      {confirmed && (
        <div className="notice" role="status">
          <strong>Booking request captured</strong>
          <p>
            {confirmed.space} on {confirmed.date}, {confirmed.startTime} to {confirmed.endTime}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label className="field">
          Space
          <select name="space" value={form.space} onChange={handleChange} required>
            <option value="">Select a space...</option>
            {SPACES.map((s) => (
              <option key={s} value={s}>{s}</option>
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
        <button type="submit" className="btn">Request booking</button>
      </form>
    </section>
  );
}