import React, { useState, useEffect, useCallback } from 'react';
const API_BASE = 'https://openlibrary.org/search.json';
const COVER = (id, size = 'M') => `https://covers.openlibrary.org/b/id/${id}-${size}.jpg`;

export default function App(){
  const [query, setQuery] = useState('');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState('');
  const [lang, setLang] = useState('');
  const [page, setPage] = useState(1);
  const [results, setResults] = useState([]);
  const [numFound, setNumFound] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const PAGE_SIZE = 20;

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('title', query.trim());
    if (author.trim()) params.set('author', author.trim());
    if (year.trim()) params.set('first_publish_year', year.trim());
    if (lang.trim()) params.set('language', lang.trim());
    params.set('page', page);
    params.set('limit', PAGE_SIZE);
    return params.toString();
  }, [query, author, year, lang, page]);

  useEffect(() => {
    async function fetchBooks(){
      // don't fetch if no query provided to avoid huge results; but allow if author/year provided
      if (!query.trim() && !author.trim() && !year.trim() && !lang.trim()){
        setResults([]);
        setNumFound(0);
        return;
      }
      setLoading(true);
      setError(null);
      try{
        const qs = buildQuery();
        const res = await fetch(`${API_BASE}?${qs}`);
        if (!res.ok) throw new Error('Network error when fetching books');
        const data = await res.json();
        setResults(data.docs || []);
        setNumFound(data.numFound || 0);
      }catch(err){
        setError(err.message);
      }finally{
        setLoading(false);
      }
    }
    fetchBooks();
  }, [buildQuery]);

  const onSearch = (e) => {
    e?.preventDefault();
    setPage(1);
    // useEffect will run with new state
  };

  const nextPage = () => { setPage(p => p+1); window.scrollTo({top:0, behavior:'smooth'}); };
  const prevPage = () => { setPage(p => Math.max(1, p-1)); window.scrollTo({top:0, behavior:'smooth'}); };

  return (
    <div className="app">
      <header className="header">
        <h1>Book Finder</h1>
        <p className="muted">Search books from Open Library — title, author, year, language. Covers included when available.</p>
      </header>

      <main className="container">
        <section className="search">
          <form onSubmit={onSearch} className="search-form">
            <div className="row">
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by title (e.g., Calculus, Hamlet)" />
              <button type="submit">Search</button>
            </div>

            <div className="filters">
              <input value={author} onChange={e=>setAuthor(e.target.value)} placeholder="Author (optional)" />
              <input value={year} onChange={e=>setYear(e.target.value)} placeholder="First publish year (optional)" />
              <input value={lang} onChange={e=>setLang(e.target.value)} placeholder="Language code (e.g., en, fr)" />
            </div>

            <div className="helper">Tip: partial matches work. If results are empty, try a broader title or remove filters.</div>
          </form>

          <div className="meta">
            <div>Found: <strong>{numFound.toLocaleString()}</strong></div>
            <div>Page: <strong>{page}</strong></div>
          </div>

          {loading && <div className="notice">Loading results…</div>}
          {error && <div className="error">Error: {error}</div>}

          <div className="results">
            {results.length === 0 && !loading && <div className="notice">No results yet. Try searching for a book title above.</div>}

            {results.map(doc => (
              <article key={doc.key} className="book" onClick={()=>setSelected(doc)}>
                <div className="cover">
                  {doc.cover_i ? <img src={COVER(doc.cover_i,'M')} alt={`Cover for ${doc.title}`} /> : <div className="no-cover">No cover</div>}
                </div>
                <div className="meta">
                  <h3>{doc.title}{doc.subtitle ? `: ${doc.subtitle}` : ''}</h3>
                  <div className="authors">{(doc.author_name||[]).slice(0,3).join(', ')}</div>
                  <div className="small">First publish year: {doc.first_publish_year || '—'}</div>
                  <div className="small">Subjects: {(doc.subject||[]).slice(0,5).join(', ')}</div>
                </div>
              </article>
            ))}

            {results.length > 0 && (
              <div className="pager">
                <button onClick={prevPage} disabled={page===1}>Previous</button>
                <button onClick={nextPage} disabled={(page*PAGE_SIZE) >= numFound}>Next</button>
              </div>
            )}
          </div>
        </section>

        <aside className="details">
          {selected ? (
            <div className="card">
              <button className="close" onClick={()=>setSelected(null)}>Close</button>
              <h2>{selected.title}</h2>
              <div className="sub">by {(selected.author_name||[]).join(', ')}</div>
              <div className="cover-large">
                {selected.cover_i ? <img src={COVER(selected.cover_i,'L')} alt="cover" /> : <div className="no-cover">No cover available</div>}
              </div>
              <div className="info">
                <div><strong>First published:</strong> {selected.first_publish_year || '—'}</div>
                <div><strong>Edition count:</strong> {selected.edition_count || '—'}</div>
                <div><strong>Subjects:</strong> {(selected.subject||[]).slice(0,10).join(', ') || '—'}</div>
                <div style={{marginTop:8}}><a href={`https://openlibrary.org${selected.key}`} target="_blank" rel="noreferrer">View on Open Library</a></div>
              </div>
            </div>
          ) : (
            <div className="card empty">Select a book from the list to see details.</div>
          )}
        </aside>
      </main>

      <footer className="footer">Book Finder · Open Library API · Built with React</footer>
    </div>
  );
}
