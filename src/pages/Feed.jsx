import { useState, useMemo, useEffect, useRef } from 'react';
import { useEvents, useFilteredEvents, getAllTags, getAllClubs } from '../hooks/useEvents';
import EventCard from '../components/EventCard';
import StatsCounters from '../components/StatsCounters';
import HelpModal from '../components/HelpModal';
import useScrollReveal from '../hooks/useScrollReveal';

const PAGE_SIZE = 24;

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}

export default function Feed() {
  const { events, loading, error } = useEvents();

  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [club, setClub] = useState('');
  const [showCancelled, setShowCancelled] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const searchInputRef = useRef(null);
  const feedStartRef = useRef(null);

  // Keyboard shortcut listener to focus search with '/' key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const allTags = useMemo(() => getAllTags(events), [events]);
  const allClubs = useMemo(() => getAllClubs(events), [events]);

  const filtered = useFilteredEvents(events, { search, tag, club, showCancelled, sortBy });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Trigger Scroll Reveal animations whenever pagination/filters change
  useScrollReveal(paginated);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleTagChange = (e) => {
    setTag(e.target.value);
    setPage(1);
  };

  const handleClubChange = (e) => {
    setClub(e.target.value);
    setPage(1);
  };

  const handleScrollToFeed = () => {
    feedStartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="page-header skeleton-pulse">
          <div className="skeleton-title" />
          <div className="skeleton-text" />
        </div>
        <div className="filter-bar skeleton-pulse">
          <div className="skeleton-input" />
          <div className="skeleton-select" />
          <div className="skeleton-select" />
          <div className="skeleton-select" />
        </div>
        <div className="events-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="event-card skeleton-card">
              <div className="skeleton-club" />
              <div className="skeleton-card-title" />
              <div className="skeleton-meta-line" />
              <div className="skeleton-meta-line" />
              <div className="skeleton-capacity-bar" />
              <div className="skeleton-card-footer" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <h2>Failed to load events</h2>
        <code>{error}</code>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Check that VITE_DATA_SOURCE is set correctly in your .env file.
        </p>
      </div>
    );
  }

  return (
    <div className="page-content">
      {/* Landing Page Beginning Interface */}
      <div className="landing-hero-container reveal-in">
        {/* Floating rounded glass icons */}
        <div className="floating-capsule floating-left-capsule">
          <span className="floating-capsule-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </span>
        </div>

        <div className="floating-capsule floating-right-capsule">
          <span className="floating-capsule-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
        </div>

        {/* Main large heading */}
        <h1 className="landing-title">
          Discover Tomorrow’s <br />
          <span className="landing-title-gradient">events</span> today.
        </h1>

        <p className="landing-subtitle">
          Your ultimate portal to the pulse of RVCE — track workshops, hackathons, sports, and cultural fests in real-time.
        </p>

        {/* CTA buttons */}
        <div className="landing-action-buttons">
          <button onClick={handleScrollToFeed} className="landing-btn-primary">
            Explore events <span style={{ marginLeft: '4px' }}>→</span>
          </button>
        </div>
      </div>

       {/* Statistics Counter Cards */}
      <StatsCounters events={events} />

      {/* Main Feed Section (Anchor point for scrolling) */}
      <div ref={feedStartRef} style={{ scrollMarginTop: '100px' }} />

      <div className="filter-controls-header reveal-in">
        <div className="search-input-wrap">
          <SearchIcon />
          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder="Search events, clubs, tags... (Press '/' to focus)"
            value={search}
            onChange={handleSearch}
          />
        </div>
        <button
          className={`mobile-filter-trigger ${mobileFiltersOpen ? 'active' : ''}`}
          onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          aria-expanded={mobileFiltersOpen}
          aria-label="Toggle filters menu"
        >
          <FilterIcon /> Filters
        </button>
      </div>

      <div className={`filter-bar ${mobileFiltersOpen ? 'mobile-open' : ''} reveal-in`}>
        <div className="filter-group-title">Filter Events</div>
        <select className="filter-select" value={tag} onChange={handleTagChange}>
          <option value="">All tags</option>
          {allTags.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select className="filter-select" value={club} onChange={handleClubChange}>
          <option value="">All clubs</option>
          {allClubs.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select className="filter-select" value={sortBy} onChange={e => { setSortBy(e.target.value); setPage(1); }}>
          <option value="newest">Newest first</option>
          <option value="date_asc">Date: soonest</option>
          <option value="date_desc">Date: latest</option>
          <option value="capacity">Filling up</option>
        </select>

        <button
          className={`filter-toggle ${showCancelled ? 'active' : ''}`}
          onClick={() => { setShowCancelled(s => !s); setPage(1); }}
        >
          {showCancelled ? '✓' : ''} Show cancelled
        </button>
      </div>

      <div className="stats-bar reveal-in">
        <span><strong>{filtered.length}</strong> events found</span>
        <span><strong>{events.filter(e => !e.is_cancelled).length}</strong> active</span>
        <span><strong>{events.filter(e => e.is_cancelled).length}</strong> cancelled</span>
        {(search || tag || club) && (
          <span>
            <button
              onClick={() => { setSearch(''); setTag(''); setClub(''); setPage(1); }}
              style={{ color: 'var(--accent)', fontSize: '0.8rem', cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'var(--font)' }}
            >
              Clear filters ×
            </button>
          </span>
        )}
      </div>

      {paginated.length === 0 ? (
        <div className="empty-state reveal-in">
          <h3>No events found for your search.</h3>
          <p>Try different keywords or clear filters.</p>
          <button
            className="empty-state-clear-btn"
            onClick={() => {
              setSearch('');
              setTag('');
              setClub('');
              setShowCancelled(false);
              setPage(1);
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="events-grid">
          {paginated.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination reveal-in">
          <button
            className="page-btn"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ←
          </button>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let p;
            if (totalPages <= 5) p = i + 1;
            else if (page <= 3) p = i + 1;
            else if (page >= totalPages - 2) p = totalPages - 4 + i;
            else p = page - 2 + i;

            return (
              <button
                key={p}
                className={`page-btn ${page === p ? 'active' : ''}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            );
          })}

          <button
            className="page-btn"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            →
          </button>
        </div>
      )}
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
