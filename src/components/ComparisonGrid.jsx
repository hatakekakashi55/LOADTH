import React from 'react';
import ProductCard from './ProductCard.jsx';

export default function ComparisonGrid({ products, query, summary }) {
  const summaryBox = summary ? (
    <div className="results__summary">
      <div className="results__summary-label">✨ Search Summary</div>
      <p className="results__summary-text">{summary}</p>
    </div>
  ) : null;

  if (!products || products.length === 0) {
    return (
      <div className="empty" id="empty-state">
        {summaryBox}
        <svg className="empty__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
          <line x1="8" y1="11" x2="14" y2="11" />
        </svg>
        <p className="empty__text">No products found matching your exact criteria.</p>
      </div>
    );
  }

  return (
    <section className="results animate-fade-in" id="results-section">
      <div className="results__header">
        <div className="results__count">
          Found <span>{products.length}</span> product{products.length !== 1 ? 's' : ''}
        </div>
        <div className="results__query">
          Searched: <span>"{query}"</span>
        </div>
      </div>

      {summaryBox}

      <div className="grid stagger" id="product-grid">
        {products.map((product, i) => (
          <ProductCard key={i} product={product} rank={i + 1} />
        ))}
      </div>
    </section>
  );
}
