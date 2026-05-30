import React, { useState, useCallback } from 'react';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import LoadingBar from './components/LoadingBar.jsx';
import ComparisonGrid from './components/ComparisonGrid.jsx';
import ErrorState from './components/ErrorState.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  const [state, setState] = useState('idle'); // idle | loading | results | error
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [summary, setSummary] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isStrictMode, setIsStrictMode] = useState(false);

  const handleSearch = useCallback(async (searchQuery, strictMode) => {
    setQuery(searchQuery);
    setState('loading');
    setProducts([]);
    setSummary('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, isStrictMode: strictMode }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error (${res.status})`);
      }

      const data = await res.json();

      if (!data.products || data.products.length === 0) {
        setProducts([]);
        setSummary(data.summary || '');
        setState('results');
        return;
      }

      setProducts(data.products);
      setSummary(data.summary || '');
      setState('results');
    } catch (err) {
      console.error('Search failed:', err);
      setErrorMsg(err.message || 'Failed to fetch results. Please try again.');
      setState('error');
    }
  }, []);

  const handleRetry = () => {
    if (query) {
      handleSearch(query, isStrictMode);
    } else {
      setState('idle');
    }
  };

  return (
    <div className="app">
      <Header />

      {(state === 'idle' || state === 'loading') && (
        <SearchBar onSearch={(q, strict) => handleSearch(q, strict)} isLoading={state === 'loading'} isStrictMode={isStrictMode} setIsStrictMode={setIsStrictMode} />
      )}

      {state === 'loading' && <LoadingBar />}

      {state === 'results' && (
        <>
          <SearchBar onSearch={(q, strict) => handleSearch(q, strict)} isLoading={false} isStrictMode={isStrictMode} setIsStrictMode={setIsStrictMode} />
          <ComparisonGrid products={products} query={query} summary={summary} />
        </>
      )}

      {state === 'error' && (
        <>
          <SearchBar onSearch={(q, strict) => handleSearch(q, strict)} isLoading={false} isStrictMode={isStrictMode} setIsStrictMode={setIsStrictMode} />
          <ErrorState message={errorMsg} onRetry={handleRetry} />
        </>
      )}

      <Footer />
    </div>
  );
}
