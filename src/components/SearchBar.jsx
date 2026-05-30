import React, { useState } from 'react';

const SUGGESTIONS = [
  'Best wireless earbuds under ₹2000',
  'Gaming laptop with RTX 4060',
  'iPhone 16 vs Samsung S25',
  'Best smartwatch for fitness',
  'Mechanical keyboard under ₹5000',
];

export default function SearchBar({ onSearch, isLoading, isStrictMode, setIsStrictMode }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim(), isStrictMode);
    }
  };

  const handleSuggestion = (suggestion) => {
    setQuery(suggestion);
    onSearch(suggestion, isStrictMode);
  };

  return (
    <section className="hero" id="hero-section">
      <div className="hero__tagline">AI-Powered Comparison Engine</div>
      <h1 className="hero__title">
        Find the <span>best deals</span> across the internet
      </h1>
      <p className="hero__subtitle">
        Describe what you're looking for in plain English. Our AI scrapes Amazon & Flipkart, 
        analyzes every listing, and ranks them by true value for money.
      </p>

      <form className="search" id="search-form" onSubmit={handleSubmit}>
        <div className="search__container">
          <svg className="search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            id="search-input"
            className="search__input"
            type="text"
            placeholder="e.g., Best noise cancelling headphones under ₹3000..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isLoading}
            autoFocus
          />
          <button
            id="search-button"
            className="search__button"
            type="submit"
            disabled={!query.trim() || isLoading}
          >
            <svg className="search__button-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            <span className="search__button-text">Search</span>
          </button>
        </div>

        <div className="search__mode-toggle">
          <label className="toggle-label">
            <input 
              type="checkbox" 
              className="toggle-input" 
              checked={isStrictMode} 
              onChange={(e) => setIsStrictMode(e.target.checked)} 
              disabled={isLoading}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-text">Strict Exact Match Mode</span>
          </label>
        </div>

        <div className="search__hints" id="search-hints">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              type="button"
              className="search__hint"
              onClick={() => handleSuggestion(s)}
              disabled={isLoading}
            >
              {s}
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}
