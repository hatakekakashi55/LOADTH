import React, { useState } from 'react';

function StarIcon({ filled }) {
  return (
    <svg
      className={`card__star ${filled ? '' : 'card__star--empty'}`}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default function ProductCard({ product, rank }) {
  const [imgError, setImgError] = useState(false);

  const isAmazon = product.source?.toLowerCase().includes('amazon');
  const isFlipkart = product.source?.toLowerCase().includes('flipkart');

  const rating = parseFloat(product.rating) || 0;
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  const sourceColor = isAmazon ? 'amazon' : isFlipkart ? 'flipkart' : 'amazon';

  return (
    <a 
      className="card animate-fade-in" 
      id={`product-card-${rank}`}
      href={product.link || '#'}
      target={product.link ? "_blank" : undefined}
      rel={product.link ? "noopener noreferrer" : undefined}
      style={{ cursor: product.link ? 'pointer' : 'default', textDecoration: 'none', color: 'inherit', display: 'flex' }}
      onClick={(e) => { if (!product.link) e.preventDefault(); }}
    >
      {rank === 1 && (
        <div className="card__badge card__badge--best">🏆 Best Value</div>
      )}
      {rank > 1 && rank <= 3 && (
        <div className="card__badge card__badge--rank">#{rank}</div>
      )}

      <div className="card__image-wrapper">
        {product.image && !imgError ? (
          <img
            className="card__image"
            src={product.image}
            alt={product.title}
            loading="lazy"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="card__image-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
            </svg>
            <span style={{ fontSize: '11px' }}>No image</span>
          </div>
        )}
      </div>

      <div className="card__body">
        <div className="card__source">
          {isAmazon && (
            <svg className="card__source-icon" viewBox="0 0 24 24" fill="none">
              <rect width="24" height="24" rx="4" fill="#FF9900" />
              <text x="12" y="17" textAnchor="middle" fill="#121212" fontSize="14" fontWeight="800" fontFamily="sans-serif">a</text>
            </svg>
          )}
          {isFlipkart && (
            <svg className="card__source-icon" viewBox="0 0 24 24" fill="none">
              <rect width="24" height="24" rx="4" fill="#2874F0" />
              <text x="12" y="17" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800" fontFamily="sans-serif">f</text>
            </svg>
          )}
          <span className={`card__source-name card__source-name--${sourceColor}`}>
            {product.source || 'Online Store'}
          </span>
        </div>

        <h3 className="card__title">{product.title}</h3>

        {rating > 0 && (
          <div className="card__rating">
            <div className="card__stars">
              {[1, 2, 3, 4, 5].map((i) => (
                <StarIcon key={i} filled={i <= fullStars || (i === fullStars + 1 && hasHalf)} />
              ))}
            </div>
            <span className="card__rating-text">
              {rating.toFixed(1)}
              {product.reviewCount ? ` (${product.reviewCount})` : ''}
            </span>
          </div>
        )}

        <div className="card__price-row">
          <span className="card__price">{product.price || 'N/A'}</span>
          {product.originalPrice && (
            <span className="card__price-original">{product.originalPrice}</span>
          )}
          {product.discount && (
            <span className="card__discount">{product.discount}</span>
          )}
        </div>

        {product.aiNote && (
          <div className="card__ai-note">
            <div className="card__ai-note-label">✨ AI Insight</div>
            <div className="card__ai-note-text">{product.aiNote}</div>
          </div>
        )}

        {product.link && (
          <div
            className="card__link"
            id={`buy-link-${rank}`}
          >
            View on {product.source || 'Store'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </div>
        )}
      </div>
    </a>
  );
}
