import React, { useEffect, useRef, useState } from 'react';
import { submitAppointmentRequest } from '../services/apiService';

function parseCsvRow(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseServicesCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) return [];

  const headers = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line, index) => {
    const values = parseCsvRow(line);
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] ?? '';
    });
    return {
      id: row.id || String(index + 1),
      category: row.category || 'General',
      name: row.name || 'Service',
      price: row.price || '',
      duration: row.duration || '',
      description: row.description || ''
    };
  });
}

export default function BookAppointment({ preselectedService }) {
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState(
    preselectedService ? [preselectedService] : []
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [formData, setFormData] = useState({
    clientName: '',
    phone: '',
    email: '',
    preferredContact: 'Phone',
    preferredDate: '',
    preferredTime: '',
    notes: ''
  });
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        const res = await fetch('/data/services.csv');
        if (!res.ok) return;
        const text = await res.text();
        if (!active) return;
        const parsed = parseServicesCsv(text);
        setServices(parsed);
        if (!preselectedService && parsed.length > 0) {
          setSelectedServices((prev) => (prev.length === 0 ? [parsed[0].name] : prev));
        }
      } catch {
        // Ignore fetch errors in fallback mode
      }
    }

    loadServices();
    return () => {
      active = false;
    };
  }, [preselectedService]);

  useEffect(() => {
    if (!preselectedService) return;
    setSelectedServices((prev) =>
      prev.includes(preselectedService) ? prev : [...prev, preselectedService]
    );
  }, [preselectedService]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleToggleService(serviceName) {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (selectedServices.length === 0 || submitting) return;

    setSubmitting(true);
    setSubmittedNotice('');
    setErrorNotice('');

    const joinedServices = selectedServices.join(', ');
    try {
      const result = await submitAppointmentRequest({
        ...formData,
        services: selectedServices,
        service: joinedServices
      });

      const recipientLabel = result?.recipients || 'our salon team';
      setSubmittedNotice(
        `Your appointment request (${joinedServices} • Preferred contact: ${formData.preferredContact}) was sent to ${recipientLabel}. We will reach out shortly to confirm!`
      );
    } catch (err) {
      setErrorNotice(
        err?.message || 'Unable to send your appointment request right now.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const displayValue = selectedServices.join(', ');

  return (
    <section className="page-section">
      <div className="section-header">
        <p className="gold-eyebrow">Reserve Your Spot</p>
        <h2>Book an Appointment</h2>
        <p className="body-copy">
          Fill out your details below and click the button at the bottom to send your request to our salon team.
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
          <label htmlFor="preferredContact">Preferred Method of Contact *</label>
          <select
            id="preferredContact"
            name="preferredContact"
            required
            value={formData.preferredContact}
            onChange={handleChange}
          >
            <option value="Phone">Phone</option>
            <option value="Email">Email</option>
          </select>
        </div>

        <div className="form-group" ref={dropdownRef}>
          <label htmlFor="desiredServicesInput">Desired Services *</label>
          <div className="dropdown-multiselect">
            <input
              id="desiredServicesInput"
              name="desiredServicesInput"
              type="text"
              readOnly
              required
              placeholder="Select one or more services..."
              value={displayValue}
              onClick={() => setDropdownOpen((prev) => !prev)}
            />
            {dropdownOpen && (
              <div className="dropdown-menu" role="listbox" aria-multiselectable="true">
                {services.length === 0 ? (
                  <label className="dropdown-option">
                    <input
                      type="checkbox"
                      checked={selectedServices.includes('General Salon Appointment')}
                      onChange={() => handleToggleService('General Salon Appointment')}
                    />
                    <span>General Salon Appointment</span>
                  </label>
                ) : (
                  services.map((item) => {
                    const checked = selectedServices.includes(item.name);
                    return (
                      <label key={item.id} className="dropdown-option">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleService(item.name)}
                        />
                        <span>
                          {item.name} ({item.price})
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            )}
          </div>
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

        <button
          type="submit"
          className="primary-btn submit-btn"
          disabled={selectedServices.length === 0 || submitting}
        >
          {submitting ? 'Sending...' : 'Send Appointment Email'}
        </button>

        {errorNotice && <p className="status-msg error">{errorNotice}</p>}
        {submittedNotice && <p className="success-banner">{submittedNotice}</p>}
      </form>
    </section>
  );
}