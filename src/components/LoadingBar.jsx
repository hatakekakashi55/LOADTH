import React, { useState, useEffect } from 'react';

const LOADING_TEXTS = [
  'Searching across multiple platforms...',
  'Extracting product details...',
  'Comparing prices and ratings...',
  'AI is finding the best value for you...',
  'Almost done, ranking results...',
];

export default function LoadingBar() {
  const [textIndex, setTextIndex] = useState(0);

  useEffect(() => {
    const textTimer = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % LOADING_TEXTS.length);
    }, 2000);

    return () => clearInterval(textTimer);
  }, []);

  return (
    <div className="loading animate-fade-in" id="loading-state">
      <div className="loading__status">
        <div className="loading__text">{LOADING_TEXTS[textIndex]}</div>
        <div className="loading__subtext">This usually takes 10-15 seconds</div>
      </div>

      <div className="loading__bar-container">
        <div className="loading__bar"></div>
      </div>
    </div>
  );
}
