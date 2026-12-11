import React, { useEffect, useState } from 'react';
import { fetchMenuServices } from '../services/apiService';

export default function Menu({ onSelectServiceToBook }) {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetchMenuServices()
      .then((data) => {
        if (isMounted) {
          setServices(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to load menu.');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = ['All', ...new Set(services.map((item) => item.Category).filter(Boolean))];

  const filteredServices =
    selectedCategory === 'All'
      ? services
      : services.filter((item) => item.Category === selectedCategory);

  return (
    <section className="page-section">
      <div className="section-header">
        <p className="gold-eyebrow">Treat Yourself</p>
        <h2>Service &amp; Glam Menu</h2>
        <p className="body-copy">
          Loaded directly from <code>public/data/menu.csv</code>. Pick any service below to request an appointment.
        </p>
      </div>

      {!loading && !error && (
        <div className="filter-bar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="status-msg">Loading menu services...</p>}
      {error && <p className="status-msg error">{error}</p>}

      {!loading && !error && (
        <div className="menu-grid">
          {filteredServices.map((item) => (
            <article key={item.id} className="menu-card">
              <div className="menu-card-top">
                <span className="menu-category-tag">{item.Category}</span>
                <span className="menu-price">{item.Price}</span>
              </div>
              <h3>{item.ServiceName}</h3>
              <p className="menu-desc">{item.Description}</p>
              <div className="menu-card-footer">
                <span className="menu-duration">{item.Duration}</span>
                <button
                  type="button"
                  className="secondary-btn small-btn"
                  onClick={() => onSelectServiceToBook(item.ServiceName)}
                >
                  Book This
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
