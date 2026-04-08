import React, { useEffect, useState } from 'react';
import { getAuthUser, readUsers } from '../utils/auth';

const WEB3FORMS_ACCESS_KEY =
  process.env.REACT_APP_WEB3FORMS_ACCESS_KEY || '3998b281-5da1-420d-84a7-28829af647cf';

function getUserProfile() {
  const auth = getAuthUser();
  if (!auth?.email) return { name: '', email: '' };
  const allUsers = readUsers();
  const found = allUsers.find(
    user => user.email.toLowerCase() === auth.email.toLowerCase()
  );
  return {
    name: found?.name || '',
    email: auth.email,
  };
}

export default function BookAppointment() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    date: '',
    time: '',
    message: '',
  });
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = getUserProfile();
    setForm(prev => ({ ...prev, name: user.name, email: user.email }));
  }, []);

  function onChange(event) {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setResult('');
    setError('');

    if (!form.date) {
      setError('Please select an appointment date.');
      return;
    }

    try {
      setLoading(true);
      const dateText = new Date(form.date).toLocaleDateString();
      const timeText = form.time || 'Not specified';
      const noteText = form.message || 'No extra notes added.';
      const fullAddress = [
        form.addressLine1,
        form.addressLine2,
        [form.city, form.state].filter(Boolean).join(', '),
        form.postalCode,
        form.country,
      ]
        .filter(Boolean)
        .join(', ');

      const userEmailBody = `Hello ${form.name || 'Farmer'},\n\nYour Plant Doctor appointment has been booked successfully.\n\nDate: ${dateText}\nTime: ${timeText}\nPhone: ${form.phone || 'Not provided'}\nAddress: ${fullAddress || 'Not provided'}\nNotes: ${noteText}\n\nWe will connect with you on your selected schedule.\n\n- Plant Doctor Team`;

      const formData = new FormData();
      formData.append('access_key', WEB3FORMS_ACCESS_KEY);
      formData.append('name', form.name || 'Plant Doctor User');
      formData.append('email', form.email);
      formData.append('subject', `Appointment booked for ${dateText}`);
      formData.append('message', userEmailBody);
      formData.append('phone', form.phone || 'Not provided');
      formData.append('address', fullAddress || 'Not provided');
      formData.append('replyto', form.email);
      formData.append('autoresponse', userEmailBody);
      formData.append('appointment_date', dateText);
      formData.append('appointment_time', timeText);
      formData.append('botcheck', '');

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to book appointment.');
      }

      setResult(
        `Appointment booked for ${dateText}${
          form.time ? ` at ${form.time}` : ''
        }. A confirmation email has been sent.`
      );
      setForm(prev => ({
        ...prev,
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
        date: '',
        time: '',
        message: '',
      }));
    } catch (submitError) {
      setError(submitError.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div className="plant-banner">
        <img
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80"
          alt="Green crops field"
        />
        <div className="plant-banner__overlay">Healthy crops, healthier planning 🌿</div>
      </div>

      <h1>Book Plant Doctor Appointment</h1>
      <p className="muted" style={{ marginTop: -8 }}>
        Select a date from the calendar and reserve your plant-care consultation.
      </p>

      <form className="form" onSubmit={onSubmit}>
        <label className="form__label">Name</label>
        <input
          className="form__input"
          type="text"
          name="name"
          value={form.name}
          onChange={onChange}
          placeholder="Your name"
          required
        />

        <label className="form__label">Email</label>
        <input
          className="form__input"
          type="email"
          name="email"
          value={form.email}
          onChange={onChange}
          placeholder="you@example.com"
          required
        />

        <label className="form__label">Phone Number</label>
        <input
          className="form__input"
          type="tel"
          name="phone"
          value={form.phone}
          onChange={onChange}
          placeholder="+91 98765 43210"
          required
        />

        <label className="form__label">Address Line 1</label>
        <input
          className="form__input"
          type="text"
          name="addressLine1"
          value={form.addressLine1}
          onChange={onChange}
          placeholder="House/Farm name, street"
          required
        />

        <label className="form__label">Address Line 2 (optional)</label>
        <input
          className="form__input"
          type="text"
          name="addressLine2"
          value={form.addressLine2}
          onChange={onChange}
          placeholder="Village/Area"
        />

        <div className="grid-2">
          <div>
            <label className="form__label">City</label>
            <input
              className="form__input"
              type="text"
              name="city"
              value={form.city}
              onChange={onChange}
              placeholder="City"
              required
            />
          </div>
          <div>
            <label className="form__label">State</label>
            <input
              className="form__input"
              type="text"
              name="state"
              value={form.state}
              onChange={onChange}
              placeholder="State"
              required
            />
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label className="form__label">Postal Code</label>
            <input
              className="form__input"
              type="text"
              name="postalCode"
              value={form.postalCode}
              onChange={onChange}
              placeholder="Postal code"
              required
            />
          </div>
          <div>
            <label className="form__label">Country</label>
            <input
              className="form__input"
              type="text"
              name="country"
              value={form.country}
              onChange={onChange}
              placeholder="Country"
              required
            />
          </div>
        </div>

        <label className="form__label">Appointment Date</label>
        <input
          className="form__input"
          type="date"
          name="date"
          value={form.date}
          onChange={onChange}
          min={new Date().toISOString().split('T')[0]}
          required
        />

        <label className="form__label">Preferred Time (optional)</label>
        <input
          className="form__input"
          type="time"
          name="time"
          value={form.time}
          onChange={onChange}
        />

        <label className="form__label">Notes (optional)</label>
        <textarea
          className="form__input"
          name="message"
          rows={3}
          placeholder="Mention crop type, issue severity, and location"
          value={form.message}
          onChange={onChange}
        />

        {error && <div className="alert alert--error">{error}</div>}
        {result && <div className="alert alert--success">{result}</div>}

        <button className="btn btn--primary" type="submit" disabled={loading}>
          {loading ? 'Booking…' : 'Book Appointment'}
        </button>
      </form>

      <div className="plant-image-strip" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80"
          alt="Green leaves"
        />
        <img
          src="https://images.unsplash.com/photo-1471193945509-9ad0617afabf?auto=format&fit=crop&w=900&q=80"
          alt="Plant nursery"
        />
        <img
          src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80"
          alt="Field"
        />
      </div>
    </div>
  );
}
