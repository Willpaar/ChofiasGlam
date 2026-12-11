import React, { useEffect, useState } from 'react';
import { fetchReviewGallery } from '../services/apiService';

function StarRating({ rating = 5 }) {
  const numeric = Number(rating) || 5;
  const fullStars = Math.max(0, Math.min(5, Math.floor(numeric)));
  const hasHalf = numeric - fullStars >= 0.5 && fullStars < 5;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalf ? 1 : 0));

  return (
    <div
      className="review-rating"
      aria-label={`${numeric} out of 5 stars`}
    >
      <span className="stars-visual" aria-hidden="true">
        {'★'.repeat(fullStars)}
        {hasHalf ? '⯪' : ''}
        {'☆'.repeat(emptyStars)}
      </span>
      <span className="rating-value">{numeric.toFixed(1)} / 5.0</span>
    </div>
  );
}

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [lightboxReview, setLightboxReview] = useState(null);

  useEffect(() => {
    let active = true;

    fetchReviewGallery()
      .then((items) => {
        if (active && Array.isArray(items)) {
          setReviews(items);
        }
      })
      .catch(() => {
        if (active) setReviews([]);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!lightboxReview) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setLightboxReview(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxReview]);

  return (
    <section className="page-section">
      <div className="section-header">
        <p className="gold-eyebrow">Client Love &amp; Results</p>
        <h2>Glam Gallery &amp; Reviews</h2>
        <p className="body-copy">
          See real client sets, sparkles, and five-star feedback from our studio.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="empty-box">
          <p>No client reviews available right now.</p>
        </div>
      ) : (
        <div className="services-grid reviews-grid">
          {reviews.map((rev) => (
            <article key={rev.id} className="service-card review-card">
              <div className="review-card-media">
                {rev.src ? (
                  <button
                    type="button"
                    className="review-img-container review-lightbox-trigger"
                    onClick={() => setLightboxReview(rev)}
                    aria-label={`View larger photo from ${rev.user}`}
                  >
                    <img
                      src={rev.src}
                      alt={rev.alt}
                      className="responsive-img"
                      loading="lazy"
                    />
                  </button>
                ) : (
                  <div className="review-img-placeholder" aria-hidden="true">
                    <span>{rev.alt}</span>
                  </div>
                )}
              </div>

              <div className="review-card-body">
                <StarRating rating={rev.rating} />
                <p className="review-user">{rev.user}</p>
                <p className="review-description">{rev.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {lightboxReview && lightboxReview.src && (
        <div
          className="review-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Review by ${lightboxReview.user}`}
          onClick={() => setLightboxReview(null)}
        >
          <div
            className="review-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="review-lightbox-close"
              onClick={() => setLightboxReview(null)}
              aria-label="Close photo preview"
            >
              &times;
            </button>
            <img
              src={lightboxReview.src}
              alt={lightboxReview.alt}
              className="review-lightbox-img"
            />
            <div className="review-lightbox-meta">
              <StarRating rating={lightboxReview.rating} />
              <strong>{lightboxReview.user}</strong>
              <p>{lightboxReview.description}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}