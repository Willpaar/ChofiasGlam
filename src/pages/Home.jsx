import React, { useMemo } from 'react';

export default function Home({ onNavigate }) {
  const homePhotos = useMemo(() => {
    const modules = import.meta.glob(
      '../assets/home/*.{png,jpg,jpeg,webp,gif,svg,PNG,JPG,JPEG,WEBP,GIF,SVG}',
      { eager: true }
    );

    const byKey = {};
    const list = [];

    Object.entries(modules).forEach(([filePath, mod]) => {
      const fileName = filePath.split('/').pop() || '';
      const lowerName = fileName.toLowerCase();
      const baseName = lowerName.replace(/\.[^/.]+$/, '');
      const src = typeof mod === 'string' ? mod : mod?.default || '';

      if (src) {
        byKey[lowerName] = src;
        byKey[baseName] = src;
        list.push({ fileName, lowerName, baseName, src });
      }
    });

    return { byKey, list };
  }, []);

  const sofiaPhoto =
    homePhotos.byKey['sofia.jpeg'] ||
    homePhotos.byKey['sofia.jpg'] ||
    homePhotos.byKey['sofia.png'] ||
    homePhotos.byKey['sofia.webp'] ||
    homePhotos.byKey['sofia'] ||
    homePhotos.list[0]?.src ||
    '';

  const apartmentSetupPhoto =
    homePhotos.byKey['setup.jpeg'] ||
    homePhotos.byKey['setup.jpg'] ||
    homePhotos.byKey['setup.png'] ||
    homePhotos.byKey['setup.webp'] ||
    homePhotos.byKey['setup'] ||
    homePhotos.list.find((item) => item.src !== sofiaPhoto)?.src ||
    sofiaPhoto;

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
            become a K–1st grade teacher. She started <strong>Chofia&apos;s Glamies</strong> to
            help pay for college by offering budget-friendly options for parents who
            want their kids&apos; hair and nails done—while also welcoming adult clients.
          </p>
        </div>
        {sofiaPhoto && (
          <div className="hero-image-wrap about-image-wrap">
            <img
              src={sofiaPhoto}
              alt="Sofia, founder of Chofia's Glamies"
              className="responsive-img"
            />
          </div>
        )}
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

        {apartmentSetupPhoto && (
          <div className="hero-image-wrap setup-image-wrap">
            <img
              src={apartmentSetupPhoto}
              alt="Sofia's apartment nail and beauty setup"
              className="responsive-img"
            />
          </div>
        )}
      </div>
    </section>
  );
}