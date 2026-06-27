import { useEffect } from 'react';

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  );
}

function HelpSectionIcon({ type }) {
  switch (type) {
    case 'search':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      );
    case 'bookmark':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
        </svg>
      );
    case 'database':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3"/>
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
          <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>
        </svg>
      );
    case 'keyboard':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" ry="2"/>
          <line x1="6" y1="8" x2="6" y2="8"/><line x1="10" y1="8" x2="10" y2="8"/><line x1="14" y1="8" x2="14" y2="8"/><line x1="18" y1="8" x2="18" y2="8"/>
          <line x1="6" y1="12" x2="6" y2="12"/><line x1="10" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="14" y2="12"/><line x1="18" y1="12" x2="18" y2="12"/>
          <line x1="7" y1="16" x2="17" y2="16"/>
        </svg>
      );
    case 'support':
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      );
  }
}

export default function HelpModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    // Prevent scrolling behind modal
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span className="modal-logo-badge">HELP & INFO</span>
            <h2 id="modal-title">Campus Events Guide</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close help modal">
            <CloseIcon />
          </button>
        </div>

        <div className="modal-body-content">
          <p className="modal-intro">
            Welcome to the <strong>RVCE Campus Events Hub</strong>. Here is a quick guide on how to search, navigate, and manage events across all 12,000+ campus records.
          </p>

          <div className="help-grid">
            <div className="help-section-card">
              <div className="help-section-header">
                <HelpSectionIcon type="search" />
                <h3>Smart Filtering & Searching</h3>
              </div>
              <p>
                Use the search input to filter by event title, host club name, tags, or description. Use the drop-downs to filter by specific clubs or tags, and sort events by newest first, soonest date, or registration capacity.
              </p>
            </div>

            <div className="help-section-card">
              <div className="help-section-header">
                <HelpSectionIcon type="bookmark" />
                <h3>Persistent Bookmarks</h3>
              </div>
              <p>
                Click the bookmark ribbon icon on any event card to save it. Bookmarks are saved directly in your browser's local cache so they remain persistent even if you refresh or close the tab.
              </p>
            </div>

            <div className="help-section-card">
              <div className="help-section-header">
                <HelpSectionIcon type="database" />
                <h3>12,000+ Records Ingestion</h3>
              </div>
              <p>
                This app dynamically parses a dataset of 12,000+ events. Inconsistencies in dates, capacities, coordinates, emails, and social handles are automatically normalized at runtime for a smooth browsing experience.
              </p>
            </div>

            <div className="help-section-card">
              <div className="help-section-header">
                <HelpSectionIcon type="keyboard" />
                <h3>Keyboard Shortcuts</h3>
              </div>
              <div className="shortcut-list">
                <div className="shortcut-item">
                  <kbd>/</kbd> <span>Focus search input instantly</span>
                </div>
                <div className="shortcut-item">
                  <kbd>Esc</kbd> <span>Close active modal or detail page</span>
                </div>
                <div className="shortcut-item">
                  <kbd>Enter</kbd> <span>Navigate to highlighted card</span>
                </div>
              </div>
            </div>

            <div className="help-section-card full-width">
              <div className="help-section-header">
                <HelpSectionIcon type="support" />
                <h3>Organizers & Contact Support</h3>
              </div>
              <p>
                Each event page lists contact details for the host club. If you have questions about specific tickets or schedules, click on the organizer's email or social link to open direct communication.
              </p>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-btn-primary" onClick={onClose}>Got it, thanks!</button>
        </div>
      </div>
    </div>
  );
}
