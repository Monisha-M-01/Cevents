import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, formatTime } from '../utils/normalizeEvent';

export default function TimelineSection({ events }) {
  const navigate = useNavigate();

  // Get top 5 upcoming active events with valid dates
  const timelineEvents = useMemo(() => {
    return events
      .filter(e => !e.is_cancelled && e.start_time && e.start_time > new Date())
      .sort((a, b) => a.start_time - b.start_time)
      .slice(0, 5);
  }, [events]);

  if (timelineEvents.length === 0) {
    return null;
  }

  return (
    <div className="timeline-wrapper reveal-in">
      <div className="timeline-header">
        <span className="timeline-badge-tag">HIGHLIGHTS</span>
        <h2>Featured Event Roadmap</h2>
        <p>A chronological timeline of key upcoming events on campus</p>
      </div>

      <div className="timeline-track-container">
        <div className="timeline-line-main" />

        {timelineEvents.map((event, index) => {
          const formattedDate = formatDate(event.start_time);
          const formattedTime = formatTime(event.start_time);
          const isEven = index % 2 === 0;

          return (
            <div 
              key={event.id} 
              className={`timeline-item ${isEven ? 'timeline-item-left' : 'timeline-item-right'}`}
            >
              {/* Timeline Center Node */}
              <div className="timeline-node">
                <div className="timeline-node-inner" />
              </div>

              {/* Event Glassmorphic Card */}
              <div 
                className="timeline-content-card"
                onClick={() => navigate(`/event/${event.id}`)}
              >
                <div className="timeline-card-header">
                  <div className="timeline-club-badge">{event.host_club}</div>
                  <div className="timeline-date-chip">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                      <line x1="16" y1="2" x2="16" y2="6"/>
                      <line x1="8" y1="2" x2="8" y2="6"/>
                      <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    <span>{formattedDate} · {formattedTime}</span>
                  </div>
                </div>

                <h3 className="timeline-event-title">{event.title}</h3>

                <p className="timeline-description-preview">
                  {event.description && event.description.length > 120
                    ? `${event.description.substring(0, 120)}...`
                    : event.description || 'No description provided.'}
                </p>

                <div className="timeline-card-footer">
                  <div className="timeline-location">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span>
                      {event.location.isTBD
                        ? 'Venue TBD'
                        : event.location.room_number
                          ? `${event.location.building}, Rm ${event.location.room_number}`
                          : event.location.building}
                    </span>
                  </div>

                  <span className="timeline-view-btn">
                    Details
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12"/>
                      <polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </span>
                </div>
                
                <div className="timeline-card-glow" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
