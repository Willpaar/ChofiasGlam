import React, { useEffect, useState } from 'react';
import {
  fetchMenuServices,
  SALON_RECIPIENT_EMAILS,
  submitAppointmentRequest
} from '../services/apiService';

export default function BookAppointment({ preselectedService }) {
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    clientName: '',
    phone: '',
    email: '',
    service: preselectedService || '',
    preferredDate: '',
    preferredTime: '',
    notes: ''
  });
  const [submittedNotice, setSubmittedNotice] = useState('');

  useEffect(() => {
    fetchMenuServices()
      .then((data) => {
        setServices(data);
        if (!preselectedService && data.length > 0) {
          setFormData((prev) => ({
            ...prev,
            service: prev.service || data[0].ServiceName
          }));
        }
      })
      .catch(() => {
        // Fallback if CSV cannot be read
      });
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await submitAppointmentRequest(formData);
    setSubmittedNotice(
      `Your email app has been opened to send your request to ${SALON_RECIPIENT_EMAILS}. We will reach out shortly to confirm!`
    );
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <p className="gold-eyebrow">Reserve Your Spot</p>
        <h2>Book an Appointment</h2>
        <p className="body-copy">
          Fill out your details below and click the button at the bottom to email our salon team directly.
        </p>
      </div>

      <form className="booking-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="clientName">Full Name *</label>
          <input
            id="clientName"
            name="clientName"
            type="text"
            required
            placeholder="Your name"
            value={formData.clientName}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="phone">Phone Number *</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              placeholder="(555) 123-4567"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Your Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="service">Desired Service *</label>
          <select
            id="service"
            name="service"
            required
            value={formData.service}
            onChange={handleChange}
          >
            {services.length === 0 && (
              <option value="General Salon Appointment">General Salon Appointment</option>
            )}
            {services.map((item) => (
              <option key={item.id} value={item.ServiceName}>
                {item.ServiceName} ({item.Price})
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="preferredDate">Preferred Date *</label>
            <input
              id="preferredDate"
              name="preferredDate"
              type="date"
              required
              value={formData.preferredDate}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="preferredTime">Preferred Time *</label>
            <input
              id="preferredTime"
              name="preferredTime"
              type="time"
              required
              value={formData.preferredTime}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes">Nail Shape, Inspiration, or Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows="4"
            placeholder="Tell us about your preferred nail length, colors, or questions..."
            value={formData.notes}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="primary-btn submit-btn">
          Send Appointment Email
        </button>

        {submittedNotice && <p className="success-banner">{submittedNotice}</p>}
      </form>
    </section>
  );
}
