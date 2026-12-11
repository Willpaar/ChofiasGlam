import React, { useEffect, useState } from 'react';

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
      description: row.description || '',
    };
  });
}

export default function Services({ onSelectService }) {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        const res = await fetch('/data/services.csv');
        if (!res.ok) {
          throw new Error(`Failed to load services.csv (${res.status})`);
        }
        const csvText = await res.text();
        if (!active) return;
        const parsed = parseServicesCsv(csvText);
        setServices(parsed);
        setStatus('ready');
      } catch (err) {
        if (!active) return;
        setErrorMsg(err.message || 'Could not load services.');
        setStatus('error');
      }
    }

    loadServices();
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...Array.from(new Set(services.map((s) => s.category)))];

  const visibleServices =
    selectedCategory === 'All'
      ? services
      : services.filter((item) => item.category === selectedCategory);

  return (
    <section className="page-section">
      <div className="section-header">
        <p className="gold-eyebrow">Budget-Friendly Kids &amp; Adult Options</p>
        <h2>Services</h2>
        <p className="body-copy">
          Browse available services and select one to request an appointment in
          Sofia&apos;s apartment setup.
        </p>
      </div>

      {status === 'loading' && (
        <p className="status-msg">Loading services...</p>
      )}

      {status === 'error' && (
        <p className="status-msg error">{errorMsg}</p>
      )}

      {status === 'ready' && (
        <>
          <div className="filter-bar">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`filter-pill ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {visibleServices.length === 0 ? (
            <p className="empty-box">No services found in this category.</p>
          ) : (
            <div className="menu-grid">
              {visibleServices.map((service) => (
                <article key={service.id} className="menu-card">
                  <div>
                    <div className="menu-card-top">
                      <span className="menu-category-tag">{service.category}</span>
                      <span className="menu-price">{service.price}</span>
                    </div>
                    <h3>{service.name}</h3>
                    <p className="menu-desc">{service.description}</p>
                  </div>

                  <div className="menu-card-footer">
                    <span className="menu-duration">{service.duration}</span>
                    <button
                      type="button"
                      className="primary-btn small-btn"
                      onClick={() => onSelectService && onSelectService(service)}
                    >
                      Book Service
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}