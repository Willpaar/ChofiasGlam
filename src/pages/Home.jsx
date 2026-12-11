import React from 'react';
import heroPlaceholder from '../assets/home/hero-placeholder.svg';
import gallery1 from '../assets/home/gallery-1.svg';
import gallery2 from '../assets/home/gallery-2.svg';

export default function Home({ onNavigate }) {
  return (
    <section className="page-section">
      <div className="hero-card">
        <div className="hero-text">
          <p className="gold-eyebrow">Welcome to Luxury Self-Care</p>
          <h1>Where Pink Meets Gold Elegance</h1>
          <p className="body-copy">
            At <strong>Chofia&apos;s Glam</strong>, we specialize in custom nail artistry,
            relaxing spa pedicures, and beauty treatments tailored to make you shine.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() => onNavigate('book')}
            >
              Book an Appointment
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => onNavigate('menu')}
            >
              View Service Menu
            </button>
          </div>
        </div>
        <div className="hero-image-wrap">
          <img
            src={heroPlaceholder}
            alt="Chofia's Glam Salon Interior Placeholder"
            className="responsive-img"
          />
        </div>
      </div>

      <div className="info-grid">
        <article className="info-card">
          <h3>Salon Hours</h3>
          <p>Tuesday – Friday: 9:30 AM – 7:00 PM</p>
          <p>Saturday: 9:00 AM – 6:00 PM</p>
          <p>Sunday &amp; Monday: Closed</p>
        </article>

        <article className="info-card">
          <h3>Location &amp; Contact</h3>
          <p>123 Glam Avenue, Suite 100</p>
          <p>Phone: (555) 234-5678</p>
          <p>Email: bookings@chofiasglam.com</p>
        </article>

        <article className="info-card">
          <h3>Our Promise</h3>
          <p>
            Hospital-grade sanitation, cruelty-free gel polishes, and personalized
            one-on-one glam sessions.
          </p>
        </article>
      </div>

      <div className="home-gallery">
        <h2 className="section-heading">Inside the Salon</h2>
        <div className="two-col-gallery">
          <div className="gallery-frame">
            <img src={gallery1} alt="Signature Nail Bar" className="responsive-img" />
          </div>
          <div className="gallery-frame">
            <img src={gallery2} alt="Luxury Pedicure Lounge" className="responsive-img" />
          </div>
        </div>
      </div>
    </section>
  );
}
