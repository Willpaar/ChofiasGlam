import React from 'react';

const NAV_TABS = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'book', label: 'Book Appointment' }
];

export default function Navbar({ activeTab, onSelectTab }) {
  return (
    <header className="top-bar">
      <div className="brand-container">
        <span className="brand-title">Chofia&apos;s Glam</span>
        <span className="brand-subtitle">Nail &amp; Beauty Salon</span>
      </div>
      <nav className="nav-links" aria-label="Primary Navigation">
        {NAV_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
