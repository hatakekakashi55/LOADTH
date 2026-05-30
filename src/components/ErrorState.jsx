import React from 'react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="error animate-fade-in" id="error-state">
      <svg className="error__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <h2 className="error__title">Something went wrong</h2>
      <p className="error__message">{message || 'An unexpected error occurred. Please try again.'}</p>
      <button className="error__retry" onClick={onRetry} id="retry-button">
        Try Again
      </button>
    </div>
  );
}
