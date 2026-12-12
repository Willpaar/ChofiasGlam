import React from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'book', label: 'Book Appointment' }
];

export default function Navbar({ activeTab, onSelectTab }) {
  return (
    <header className="top-bar">
      <div className="brand-container">
        <span className="brand-title">Chofias Glamies</span>
        <span className="brand-subtitle">Nail &amp; Beauty Salon</span>
      </div>

      <nav className="nav-links" aria-label="Main Navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
            aria-current={activeTab === item.id ? 'page' : undefined}
            onClick={() => onSelectTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}