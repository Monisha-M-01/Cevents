import { useNavigate } from 'react-router-dom';
import { useBookmarks } from '../hooks/useBookmarks.jsx';
import { useToast } from './Toast.jsx';
import { formatDate, formatTime } from '../utils/normalizeEvent';

function CalendarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}

function BookmarkIcon({ filled }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
    </svg>
  );
}

function CapacityBar({ capacity }) {
  const pct = capacity.pct;
  let cls = pct >= 90 || capacity.over ? 'high' : pct >= 60 ? 'medium' : 'low';
  if (capacity.over) cls = 'over';

  return (
    <div className="capacity-bar-wrap">
      <div className="capacity-bar-top">
        <span>{capacity.label}</span>
        <span>{capacity.over ? 'FULL' : `${Math.round(pct)}%`}</span>
      </div>
      <div className="capacity-bar">
        <div
          className={`capacity-bar-fill ${cls}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function EventCard({ event }) {
  const navigate = useNavigate();
  const { toggle, isBookmarked } = useBookmarks();
  const { addToast } = useToast();
  const bookmarked = isBookmarked(event.id);

  const handleBookmark = (e) => {
    e.stopPropagation();
    toggle(event.id);
    addToast(
      bookmarked
        ? `"${event.title}" removed from bookmarks`
        : `"${event.title}" saved to bookmarks`,
      'success'
    );
  };

  return (
    <div
      className={`event-card reveal-in ${event.is_cancelled ? 'cancelled' : ''}`}
      onClick={() => navigate(`/event/${event.id}`)}
      role="article"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/event/${event.id}`)}
      aria-label={`${event.title} by ${event.host_club}`}
    >
      <div className="card-club">{event.host_club}</div>

      <div className="card-title">{event.title}</div>

      <div className="card-meta">
        <div className="card-meta-row">
          <CalendarIcon />
          {event.start_time
            ? `${formatDate(event.start_time)} · ${formatTime(event.start_time)}`
            : 'Date TBD'}
        </div>
        <div className="card-meta-row">
          <MapPinIcon />
          {event.location.isTBD
            ? 'Venue TBD'
            : event.location.room_number
              ? `${event.location.building}, Room ${event.location.room_number}`
              : event.location.building}
        </div>
      </div>

      <CapacityBar capacity={event.capacity} />

      <div className="card-footer">
        <div className="card-tags">
          {event.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
          {event.tags.length > 3 && (
            <span className="tag">+{event.tags.length - 3}</span>
          )}
        </div>

        <button
          className={`bookmark-btn ${bookmarked ? 'bookmarked' : ''}`}
          onClick={handleBookmark}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark event'}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark event'}
        >
          <BookmarkIcon filled={bookmarked} />
        </button>
      </div>
    </div>
  );
}
