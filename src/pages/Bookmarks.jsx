import { useEvents } from '../hooks/useEvents';
import { useBookmarks } from '../hooks/useBookmarks.jsx';
import EventCard from '../components/EventCard';
import { useNavigate } from 'react-router-dom';
import useScrollReveal from '../hooks/useScrollReveal';

export default function Bookmarks() {
  const { events, loading } = useEvents();
  const { bookmarks } = useBookmarks();
  const navigate = useNavigate();

  const bookmarkedEvents = events.filter(e => bookmarks.has(e.id));
  useScrollReveal(bookmarkedEvents);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>Loading...</span>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="bookmarks-hero">
        <div className="bookmarks-count-chip">
          🔖 {bookmarks.size} saved
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Your Bookmarks
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
          Events you've saved for later
        </p>
      </div>

      {bookmarkedEvents.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 40 }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)' }}>
            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
          </svg>
          <h3>Nothing saved yet</h3>
          <p>Bookmark events from the feed to keep track of them here</p>
          <button
            onClick={() => navigate('/')}
            style={{
              marginTop: 16,
              padding: '9px 20px',
              background: 'var(--accent)',
              color: 'white',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              border: 'none',
            }}
          >
            Browse events
          </button>
        </div>
      ) : (
        <>
          {/* Cancelled warning */}
          {bookmarkedEvents.some(e => e.is_cancelled) && (
            <div style={{
              marginTop: 20,
              padding: '12px 16px',
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              color: '#fca5a5',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              ⚠ Some bookmarked events have been cancelled.
            </div>
          )}

          <div className="events-grid" style={{ marginTop: 16 }}>
            {bookmarkedEvents.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
