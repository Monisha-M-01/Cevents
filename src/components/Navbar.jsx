import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useBookmarks } from '../hooks/useBookmarks.jsx';
import HelpModal from './HelpModal.jsx';

function SparkleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--neon-cyan)', marginRight: '6px' }}>
      <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z" fill="currentColor" opacity="0.25"/>
      <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function Navbar() {
  const { bookmarks } = useBookmarks();
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          {/* Left: Brand logo */}
          <div className="nav-logo">
            <SparkleIcon />
            <span>IEEE RVCE Events</span>
          </div>

          {/* Middle: Navigation links */}
          <div className="nav-links-center">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link-centered ${isActive ? 'active' : ''}`}
            >
              Events
            </NavLink>
            <NavLink
              to="/bookmarks"
              className={({ isActive }) => `nav-link-centered ${isActive ? 'active' : ''}`}
            >
              Bookmarks
              {bookmarks.size > 0 && (
                <span className="nav-badge">
                  {bookmarks.size}
                </span>
              )}
            </NavLink>
          </div>

          {/* Right: Action button */}
          <div className="nav-action-right">
            <button
              onClick={() => setHelpOpen(true)}
              className="nav-btn-glowing"
              type="button"
              aria-label="Open help guide"
            >
              Help
            </button>
          </div>
        </div>
      </nav>
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
}
