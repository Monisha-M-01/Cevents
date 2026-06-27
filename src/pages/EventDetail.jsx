import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useScrollReveal from '../hooks/useScrollReveal';
import { useEvents } from '../hooks/useEvents';
import { useBookmarks } from '../hooks/useBookmarks.jsx';
import { useToast } from '../components/Toast.jsx';
import { formatDate, formatTime } from '../utils/normalizeEvent';

function BackIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  );
}

function CalIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
}

function MapIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>;
}

function MailIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
}

function UsersIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
}

function BookmarkIcon({ filled }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>;
}

function InstagramIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
}

function enrichEventDetails(event) {
  let originalDesc = event.description || "";
  if (originalDesc === "No description provided." || originalDesc.trim() === "") {
    originalDesc = `Welcome to the official portal for ${event.title}, proudly hosted by ${event.host_club}. This event is designed to foster a collaborative and engaging environment for students across departments.`;
  }
  
  if (originalDesc.length > 0 && !originalDesc.endsWith('.')) {
    originalDesc += '.';
  }

  const tagsLower = event.tags.map(t => t.toLowerCase());
  const titleLower = event.title.toLowerCase();
  
  let typeWord = "session";
  let objective = "deliver deep knowledge and hands-on skill development";
  let takeaway = "valuable insights, practical expertise, and participation credit";
  
  if (tagsLower.includes("workshop") || titleLower.includes("workshop") || tagsLower.includes("seminar")) {
    typeWord = "interactive workshop";
    objective = "provide comprehensive hands-on guidance and facilitate practical implementation of key methodologies";
    takeaway = "an enhanced skill set, practical reference templates, and a certificate of participation";
  } else if (tagsLower.includes("hackathon") || titleLower.includes("hackathon") || titleLower.includes("sprint") || titleLower.includes("competition") || titleLower.includes("showcase")) {
    typeWord = "competitive sprint";
    objective = "evaluate and challenge participants' critical thinking capabilities, creativity, and technical execution";
    takeaway = "valuable peer feedback, certificate of merit, and opportunities to win exciting prizes";
  } else if (tagsLower.includes("sports") || titleLower.includes("sports") || titleLower.includes("tournament")) {
    typeWord = "athletic competition";
    objective = "promote team synergy, sportsmanship, and physical wellness across the student community";
    takeaway = "certificates of participation, medals, and recognition for outstanding performance";
  } else if (tagsLower.includes("cultural") || tagsLower.includes("gala") || titleLower.includes("cultural") || titleLower.includes("gala") || titleLower.includes("fest")) {
    typeWord = "cultural festivity";
    objective = "showcase artistic expressions, celebrate diverse talents, and encourage community integration";
    takeaway = "a memorable experience, performance opportunities, and networking with fellow creators";
  }

  const sentence1 = ` This ${typeWord} is designed to ${objective}.`;
  const sentence2 = ` Guided by coordinators from ${event.host_club}, attendees will engage in structured modules.`;
  const sentence3 = ` All registered candidates will acquire ${takeaway}.`;
  const sentence4 = ` We encourage active participation and collaborative dialogue throughout the session.`;

  const fullDescription = `${originalDesc}${sentence1}${sentence2}${sentence3}${sentence4}`;

  const rules = [
    "Punctuality: All registered candidates are strictly required to report to the designated venue at least fifteen (15) minutes prior to the scheduled start time.",
    "Identification: Presenting a valid college identification card is mandatory for entry authorization and verification at the registration desk.",
    "Decorum & Conduct: Participants must maintain academic integrity, professional decorum, and comply with campus guidelines throughout the event.",
    "Technical Readiness: Candidates must ensure that their laptops and any other individual hardware resources are fully charged and pre-configured with required software dependencies.",
    "Final Decision: The decisions rendered by the organizing committee, facilitators, and the panel of judges shall be final, absolute, and binding under all circumstances."
  ];

  const criteria = [
    "Eligibility: Open to all undergraduate and postgraduate students currently enrolled in the institution.",
    "Registration: Only candidates possessing a successfully confirmed and verified registration token will be allowed to participate.",
    "Core Interest: A basic prior interest or foundational understanding of the event's domain is highly recommended for optimal engagement.",
    "Team Size Guidelines: For team-based events, team formations must strictly comply with the designated limits. Cross-departmental teams are allowed."
  ];

  const isTBD = event.location.isTBD || !event.start_time || !event.end_time;

  return {
    description: fullDescription,
    rules,
    criteria,
    isTBD
  };
}

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, loading } = useEvents();
  const { toggle, isBookmarked } = useBookmarks();
  const { addToast } = useToast();

  const event = events.find(e => e.id === id);
  const enriched = event ? enrichEventDetails(event) : null;

  useScrollReveal(event);

  const [showTooltip, setShowTooltip] = useState(false);

  const handleSecureSeatClick = () => {
    if (!event) return;
    if (event.is_cancelled) return;
    if (event.contact_email) {
      window.location.href = `mailto:${event.contact_email}`;
    } else {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 3000);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        navigate(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  // Scroll to top when event ID changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  if (loading) {
    return (
      <div className="page-content skeleton-pulse">
        <div className="detail-back" style={{ width: 100, height: 20 }} />
        <div className="detail-hero">
          <div className="skeleton-club" style={{ width: 120, height: 16 }} />
          <div className="skeleton-title" style={{ width: '60%', height: 40, marginTop: 12 }} />
          <div className="detail-badges" style={{ marginTop: 12 }}>
            <div className="skeleton-badge" style={{ width: 80, height: 24, borderRadius: 6 }} />
            <div className="skeleton-badge" style={{ width: 80, height: 24, borderRadius: 6 }} />
          </div>
        </div>
        <div className="detail-body">
          <div>
            <div className="skeleton-para" style={{ height: 16, marginBottom: 8 }} />
            <div className="skeleton-para" style={{ height: 16, marginBottom: 8 }} />
            <div className="skeleton-para" style={{ height: 16, marginBottom: 8 }} />
            <div className="skeleton-para" style={{ height: 16, width: '80%' }} />
          </div>
          <div className="detail-sidebar">
            <div className="skeleton-button" style={{ height: 44, borderRadius: 8 }} />
            <div className="skeleton-card" style={{ height: 240, borderRadius: 12 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!event || !enriched) {
    return (
      <div className="page-content">
        <div className="empty-state" style={{ marginTop: 80 }}>
          <h3>Event not found</h3>
          <p>This event may have been removed or the link is incorrect.</p>
          <button
            onClick={() => navigate('/')}
            style={{
              marginTop: 12,
              padding: '8px 16px',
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
            Back to events
          </button>
        </div>
      </div>
    );
  }

  const bookmarked = isBookmarked(event.id);

  const dateIsTBD = !event.start_time;
  const venueIsTBD = event.location.isTBD;

  const renderTBDBanner = () => {
    if (!dateIsTBD && !venueIsTBD) return null;

    let bannerText = "";
    if (dateIsTBD && !venueIsTBD) {
      bannerText = "📅 The date for this event will be announced soon. Register now and we'll keep you updated.";
    } else if (!dateIsTBD && venueIsTBD) {
      bannerText = "📍 The venue for this event will be announced soon. Register now and we'll keep you updated.";
    } else {
      bannerText = "📅📍 The date and venue for this event will be announced soon. Register now and we'll keep you updated.";
    }

    return (
      <div className="tbd-info-banner" style={{
        marginTop: '20px',
        padding: '12px 16px',
        borderRadius: 'var(--radius-sm)',
        background: 'rgba(245, 158, 11, 0.12)',
        border: '1px solid rgba(245, 158, 11, 0.3)',
        color: '#fbbf24',
        fontSize: '0.9rem',
        fontWeight: '500',
        lineHeight: '1.4',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
      }}>
        <span>{bannerText}</span>
      </div>
    );
  };

  const locationDisplay = () => {
    if (event.location.isTBD) return 'Venue TBD';
    const parts = [event.location.building];
    if (event.location.room_number) parts.push(`Room ${event.location.room_number}`);
    if (event.location.floor !== null) parts.push(`Floor ${event.location.floor}`);
    return parts.join(', ');
  };

  return (
    <div className="page-content reveal-in">
      <button className="detail-back" onClick={() => navigate(-1)}>
        <BackIcon /> Back to events
      </button>

      <div className="detail-hero">
        <div className="detail-club-row">
          <span className="card-club">{event.host_club}</span>
        </div>

        <h1 className="detail-title">{event.title}</h1>

        <div className="detail-badges">
          {event.is_cancelled && (
            <span className="badge badge-cancelled">✕ Cancelled</span>
          )}
          {event.requires_ticket ? (
            <span className="badge badge-ticket">🎟 Ticket required</span>
          ) : (
            <span className="badge badge-free">✓ Free entry</span>
          )}
          {event.capacity.over && !event.is_cancelled && (
            <span className="badge badge-cancelled">⚠ Over capacity</span>
          )}
        </div>

        {renderTBDBanner()}
      </div>

      <div className="detail-body">
        <div>
          <p className="detail-description" style={{ lineHeight: '1.8', fontSize: '1rem', marginBottom: '32px' }}>
            {enriched.description}
          </p>

          <div style={{ marginTop: 32 }}>
            <h2 style={{ fontSize: '1.1rem', fontFamily: 'var(--mono)', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16 }}>
              Event Rules & Guidelines
            </h2>
            <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>
              {enriched.rules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          </div>

          <div style={{ marginTop: 32 }}>
            <h2 style={{ fontSize: '1.1rem', fontFamily: 'var(--mono)', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16 }}>
              Registration Criteria
            </h2>
            <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>
              {enriched.criteria.map((crit, idx) => (
                <li key={idx}>{crit}</li>
              ))}
            </ul>
          </div>

          {enriched.isTBD && (
            <div className="important-info-alert" style={{
              marginTop: '40px',
              padding: '20px',
              borderRadius: 'var(--radius)',
              background: 'rgba(108, 99, 255, 0.1)',
              border: '1px solid rgba(108, 99, 255, 0.3)',
              boxShadow: '0 0 20px rgba(108, 99, 255, 0.1)',
            }}>
              <h3 style={{
                fontSize: '0.9rem',
                fontFamily: 'var(--mono)',
                color: '#a89fff',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                IMPORTANT INFO
              </h3>
              <p style={{
                color: 'var(--text-primary)',
                fontSize: '0.92rem',
                lineHeight: '1.5',
                fontWeight: '500'
              }}>
                THE VENUE OR THE DATE WILL BE DECLARED LATER. REGISTER NOW AND THE REST OF THE DETAILS WILL SOON BE ANNOUNCED.
              </p>
            </div>
          )}

          {event.tags.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: '0.72rem', fontFamily: 'var(--mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                Tags
              </div>
              <div className="card-tags">
                {event.tags.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            </div>
          )}

          {(event.socials.instagram || event.socials.linkedin) && (
            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: '0.72rem', fontFamily: 'var(--mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                Follow the organizer
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {event.socials.instagram && (
                  <a
                    href={`https://instagram.com/${event.socials.instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 12px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border)', background: 'var(--bg-card)',
                      fontSize: '0.8rem', color: 'var(--text-secondary)',
                    }}
                  >
                    <InstagramIcon /> {event.socials.instagram}
                  </a>
                )}
                {event.socials.linkedin && (
                  <a
                    href={`https://linkedin.com/company/${event.socials.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 12px', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border)', background: 'var(--bg-card)',
                      fontSize: '0.8rem', color: 'var(--text-secondary)',
                    }}
                  >
                    in {event.socials.linkedin}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="detail-sidebar">
          <div style={{ position: 'relative', width: '100%', marginBottom: '12px' }}>
            <button
              className={`detail-action-btn ${event.is_cancelled ? 'cancelled' : ''}`}
              onClick={handleSecureSeatClick}
              disabled={event.is_cancelled}
            >
              {event.is_cancelled ? 'Cancelled' : 'Secure Seat'}
            </button>
            {showTooltip && (
              <div className="seat-tooltip">
                Registration details will be announced soon.
              </div>
            )}
          </div>

          <button
            className={`detail-bookmark-btn ${bookmarked ? 'bookmarked' : ''}`}
            onClick={() => {
              toggle(event.id);
              addToast(
                bookmarked
                  ? `"${event.title}" removed from bookmarks`
                  : `"${event.title}" saved to bookmarks`,
                'success'
              );
            }}
          >
            <BookmarkIcon filled={bookmarked} />
            {bookmarked ? 'Bookmarked' : 'Bookmark this event'}
          </button>

          <div className="detail-card">
            <h3>Event Info</h3>

            <div className="detail-info-row">
              <CalIcon />
              <div>
                <div className="detail-info-label">Starts</div>
                <div className="detail-info-value">
                  {event.start_time ? (
                    <>{formatDate(event.start_time)}<br /><span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>{formatTime(event.start_time)}</span></>
                  ) : 'TBD'}
                </div>
              </div>
            </div>

            <div className="detail-info-row">
              <CalIcon />
              <div>
                <div className="detail-info-label">Ends</div>
                <div className="detail-info-value">
                  {event.end_time ? (
                    <>{formatDate(event.end_time)}<br /><span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>{formatTime(event.end_time)}</span></>
                  ) : 'TBD'}
                </div>
              </div>
            </div>

            <div className="detail-info-row">
              <MapIcon />
              <div>
                <div className="detail-info-label">Location</div>
                <div className="detail-info-value">{locationDisplay()}</div>
                {event.location.coords && (
                  <a
                    href={`https://maps.google.com/?q=${event.location.coords.lat},${event.location.coords.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: 4, display: 'block' }}
                  >
                    Open in Maps →
                  </a>
                )}
              </div>
            </div>

            <div className="detail-info-row">
              <UsersIcon />
              <div>
                <div className="detail-info-label">Registrations</div>
                <div className="detail-info-value">
                  {event.current_registrations} / {event.max_capacity || '?'}
                  {event.capacity.over && (
                    <span style={{ color: 'var(--red)', fontSize: '0.75rem', marginLeft: 6 }}>Over capacity</span>
                  )}
                </div>
              </div>
            </div>

            {event.contact_email && (
              <div className="detail-info-row">
                <MailIcon />
                <div>
                  <div className="detail-info-label">Contact</div>
                  <a
                    href={`mailto:${event.contact_email}`}
                    className="detail-info-value"
                    style={{ color: 'var(--accent)', fontSize: '0.85rem' }}
                  >
                    {event.contact_email}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
