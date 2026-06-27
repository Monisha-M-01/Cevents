/**
 * useEvents.js
 * 
 * Handles the DATA_SOURCE env variable requirement:
 * - If VITE_DATA_SOURCE starts with "https", fetch from URL at runtime
 * - If it's a file path, fetch via Vite's static serving (place events.json in /public)
 * 
 * Both modes produce identical normalized output.
 */

import { useState, useEffect, useMemo } from 'react';
import { normalizeEvent } from '../utils/normalizeEvent';

const DATA_SOURCE = import.meta.env.VITE_DATA_SOURCE || './events.json';

async function loadEvents() {
  let url;

  if (DATA_SOURCE.startsWith('https') || DATA_SOURCE.startsWith('http')) {
    // URL mode: fetch directly
    url = DATA_SOURCE;
  } else {
    // File path mode: Vite serves files from /public at root
    // Strip leading ./ if present
    const fileName = DATA_SOURCE.replace(/^\.\//, '');
    url = `/${fileName}`;
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load events: ${res.status} ${res.statusText}`);

  const raw = await res.json();
  if (!Array.isArray(raw)) throw new Error('Expected an array of events');

  // Normalize every event, filter out completely broken ones
  return raw
    .map(normalizeEvent)
    .filter(Boolean);
}

export function useEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    loadEvents()
      .then(data => {
        setEvents(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return { events, loading, error };
}

/**
 * Derived hook for filtered + searched events.
 */
export function useFilteredEvents(events, { search, tag, club, showCancelled, sortBy }) {
  return useMemo(() => {
    let result = [...events];

    // Filter cancelled unless explicitly shown
    if (!showCancelled) {
      result = result.filter(e => !e.is_cancelled);
    }

    // Search: title, host_club, description, tags
    if (search && search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.host_club.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Tag filter
    if (tag) {
      result = result.filter(e =>
        e.tags.some(t => t.toLowerCase() === tag.toLowerCase())
      );
    }

    // Club filter
    if (club) {
      result = result.filter(e => e.host_club === club);
    }

    // Sort
    switch (sortBy) {
      case 'date_asc':
        result.sort((a, b) => {
          if (!a.start_time && !b.start_time) return 0;
          if (!a.start_time) return 1;
          if (!b.start_time) return -1;
          return a.start_time - b.start_time;
        });
        break;
      case 'date_desc':
        result.sort((a, b) => {
          if (!a.start_time && !b.start_time) return 0;
          if (!a.start_time) return 1;
          if (!b.start_time) return -1;
          return b.start_time - a.start_time;
        });
        break;
      case 'capacity':
        result.sort((a, b) => b.capacity.pct - a.capacity.pct);
        break;
      case 'newest':
      default:
        result.sort((a, b) => {
          if (!a.created_at && !b.created_at) return 0;
          if (!a.created_at) return 1;
          if (!b.created_at) return -1;
          return b.created_at - a.created_at;
        });
    }

    return result;
  }, [events, search, tag, club, showCancelled, sortBy]);
}

/**
 * Get all unique normalized tags from events array.
 */
export function getAllTags(events) {
  const tagSet = new Set();
  events.forEach(e => e.tags.forEach(t => tagSet.add(t)));
  return Array.from(tagSet).sort();
}

/**
 * Get all unique clubs from events array.
 */
export function getAllClubs(events) {
  const clubSet = new Set();
  events.forEach(e => clubSet.add(e.host_club));
  return Array.from(clubSet).sort();
}
