import React from 'react';
import { fetchReviewGallery } from '../services/apiService';

export default function Reviews() {
  const reviewImages = fetchReviewGallery();

  return (
    <section className="page-section">
      <div className="section-header">
        <p className="gold-eyebrow">Client Love &amp; Results</p>
        <h2>Glam Gallery &amp; Reviews</h2>
        <p className="body-copy">
          Every photo placed inside <code>src/assets/reviews/</code> automatically appears in a showcase box below.
        </p>
      </div>

      {reviewImages.length === 0 ? (
        <div className="empty-box">
          <p>No review photos found yet. Add images to <code>src/assets/reviews/</code> to display them here.</p>
        </div>
      ) : (
        <div className="reviews-grid">
          {reviewImages.map((img) => (
            <figure key={img.id} className="review-box">
              <div className="review-img-container">
                <img src={img.src} alt={img.alt} className="responsive-img" />
              </div>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
