import React from 'react';
import sofiaPhoto from '../assets/home/sofia.jpeg';
import apartmentSetupPhoto from '../assets/home/setup.jpeg';

export default function Home({ onNavigate }) {
  return (
    <section className="page-section">
      {/* 1. Hero: Book Appointment & See Services */}
      <div className="hero-card">
        <div className="hero-text">
          <p className="gold-eyebrow">Chofia&apos;s Glam &bull; By Appointment Only</p>
          <h1>Affordable Glam for Kids &amp; Adults</h1>
          <p className="body-copy">
            We don&apos;t keep set salon hours—appointments are scheduled directly by
            reaching out. Explore our services or request a time that works for you.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() => onNavigate('book')}
            >
              Book Appointment
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => onNavigate('services')}
            >
              See Services
            </button>
          </div>
        </div>
      </div>

      {/* 2. About Sofia: Picture on Left, Text on Right */}
      <div className="hero-card">
        <div className="hero-text about-text">
          <p className="gold-eyebrow">Meet the Founder</p>
          <h2>About Sofia</h2>
          <p className="body-copy">
            Sofia is a student at Texas Tech University studying early education to
            become a K–1st grade teacher. She started <strong>Chofia&apos;s Glam</strong> to
            help pay for college by offering budget-friendly options for parents who
            want their kids&apos; hair and nails done—while also welcoming adult clients.
          </p>
        </div>
      <div className="hero-image-wrap about-image-wrap">
          <img
            src={sofiaPhoto}
            alt="Sofia, founder of Chofia's Glamies"
            className="responsive-img"
          />
        </div>
      </div>

      {/* 3. Our Apartment Setup: Picture on Left, Text on Right */}
      <div className="hero-card">
        <div className="hero-text setup-text">
          <p className="gold-eyebrow">Transparent &amp; Upfront</p>
          <h2>Our Apartment Setup</h2>
          <p className="body-copy">
            We don&apos;t have a commercial storefront or fixed walk-in hours. All
            sessions take place out of Sofia&apos;s apartment by appointment, and we want
            you to see the exact space and setup before you book.
          </p>
        </div>
        <div className="hero-image-wrap setup-image-wrap">
          <img
            src={apartmentSetupPhoto}
            alt="Sofia's apartment nail and beauty setup"
            className="responsive-img"
          />
        </div>
      </div>
    </section>
  );
}