/**
 * normalizeEvent.js
 * 
 * The dataset is intentionally messy. This module is the single place
 * where all data inconsistencies are handled. Every event passes through
 * here before touching any UI component.
 * 
 * Known issues handled:
 * 1. start_time / end_time: Unix ms timestamp OR ISO string OR null
 * 2. map_coordinates: {latitude,longitude} OR {lat,lng} OR [lat,lng] OR null
 * 3. contact_email: valid email OR "—" (em dash) OR garbage string
 * 4. tags: inconsistent casing ("FREE FOOD", "FreeFood", "freefood") — normalized to Title Case
 * 5. current_registrations > max_capacity (overfilled events)
 * 6. organizer_socials: null OR object with null values inside
 * 7. is_cancelled: event still present in feed when cancelled
 * 8. room_number: null for TBD venues
 * 9. building: "TBD" string
 */

/**
 * Parse any time value into a JS Date, or null if unparseable.
 * Handles both Unix ms timestamps and ISO strings.
 */
export function parseTime(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') {
    // Unix timestamp in milliseconds
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'string') {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

/**
 * Extract [lat, lng] from any coordinate format, or null.
 */
export function parseCoords(coords) {
  if (!coords) return null;

  // Format 1: [lat, lng] array
  if (Array.isArray(coords) && coords.length === 2) {
    const [lat, lng] = coords;
    if (typeof lat === 'number' && typeof lng === 'number') return { lat, lng };
  }

  // Format 2: { latitude, longitude }
  if (typeof coords === 'object' && 'latitude' in coords && 'longitude' in coords) {
    const { latitude: lat, longitude: lng } = coords;
    if (typeof lat === 'number' && typeof lng === 'number') return { lat, lng };
  }

  // Format 3: { lat, lng }
  if (typeof coords === 'object' && 'lat' in coords && 'lng' in coords) {
    const { lat, lng } = coords;
    if (typeof lat === 'number' && typeof lng === 'number') return { lat, lng };
  }

  return null;
}

/**
 * Validate an email string. Returns null for "—", empty, or invalid strings.
 */
export function parseEmail(email) {
  if (!email || typeof email !== 'string') return null;
  const trimmed = email.trim();
  const lower = trimmed.toLowerCase();
  // reject placeholder strings
  if (
    trimmed === '—' || 
    trimmed === '-' || 
    trimmed === '' || 
    lower === 'null' || 
    lower === 'none' || 
    lower === 'n/a'
  ) return null;
  // basic email validation
  if (!trimmed.includes('@')) return null;
  return trimmed;
}

/**
 * Normalize tags: deduplicate, trim, convert to consistent Title Case.
 * "FREE FOOD", "FreeFood", "freefood" → "Free Food"
 */
export function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];

  const seen = new Set();
  return tags
    .filter(tag => typeof tag === 'string' && tag.trim())
    .map(tag => {
      // Split on spaces and capital letter boundaries for camelCase tags
      return tag
        .replace(/([a-z])([A-Z])/g, '$1 $2') // split camelCase
        .toLowerCase()
        .replace(/\b\w/g, c => c.toUpperCase()) // Title Case
        .trim();
    })
    .filter(tag => {
      const key = tag.toLowerCase();
      if (
        key === '' || 
        key === 'null' || 
        key === 'none' || 
        key === 'n/a' || 
        key === '—' || 
        key === '-'
      ) return false;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/**
 * Normalize organizer_socials. Returns object with instagram/linkedin
 * only if they are non-null strings and not placeholders.
 */
export function parseSocials(socials) {
  if (!socials || typeof socials !== 'object') return { instagram: null, linkedin: null };
  
  const cleanSocial = (val) => {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    const lower = trimmed.toLowerCase();
    if (
      trimmed === '' || 
      trimmed === '—' || 
      trimmed === '-' || 
      lower === 'null' || 
      lower === 'none' || 
      lower === 'n/a'
    ) return null;
    return trimmed;
  };

  return {
    instagram: cleanSocial(socials.instagram),
    linkedin: cleanSocial(socials.linkedin),
  };
}

/**
 * Determine if an event's location is TBD (not yet confirmed).
 */
export function isLocationTBD(location) {
  if (!location) return true;
  if (!location.building) return true;
  const b = location.building.trim().toLowerCase();
  return b === '' || b === 'tbd' || b === 'null' || b === 'none' || b === 'n/a' || b === '—';
}

/**
 * Returns a human-readable capacity status.
 */
export function capacityStatus(current, max) {
  const currentNum = typeof current === 'number' ? current : 0;
  const maxNum = typeof max === 'number' ? max : 0;
  if (maxNum <= 0) return { label: 'Unknown capacity', pct: 0, full: false, over: false };
  const pct = Math.min((currentNum / maxNum) * 100, 100);
  const over = currentNum > maxNum;
  const full = currentNum >= maxNum;
  let label;
  if (over) label = 'Over capacity';
  else if (pct >= 90) label = 'Almost full';
  else if (pct >= 60) label = 'Filling up';
  else label = 'Seats available';
  return { label, pct, full, over };
}

/**
 * Master normalizer. Takes a raw event object, returns a clean one.
 * Never throws — if something is malformed, it becomes null/default.
 */
export function normalizeEvent(raw) {
  if (!raw || typeof raw !== 'object') return null;

  // Title fallback
  let title = raw.title;
  if (typeof title === 'string') {
    const t = title.trim();
    const tl = t.toLowerCase();
    if (t === '' || tl === 'null' || tl === 'none' || tl === 'n/a' || t === '—') {
      title = 'Untitled Event';
    } else {
      title = t;
    }
  } else {
    title = 'Untitled Event';
  }

  // Host club fallback
  let hostClub = raw.host_club;
  if (typeof hostClub === 'string') {
    const h = hostClub.trim();
    const hl = h.toLowerCase();
    if (h === '' || hl === 'null' || hl === 'none' || hl === 'n/a' || h === '—') {
      hostClub = 'Unknown Club';
    } else {
      hostClub = h;
    }
  } else {
    hostClub = 'Unknown Club';
  }

  // Description fallback
  let description = raw.description;
  if (typeof description === 'string') {
    const d = description.trim();
    const dl = d.toLowerCase();
    if (d === '' || dl === 'null' || dl === 'none' || dl === 'n/a' || d === '—') {
      description = 'No description provided.';
    } else {
      description = d;
    }
  } else {
    description = 'No description provided.';
  }

  const startTime = parseTime(raw.start_time);
  const endTime = parseTime(raw.end_time);
  const coords = parseCoords(raw.location?.map_coordinates);
  const email = parseEmail(raw.contact_email);
  const tags = normalizeTags(raw.tags);
  const socials = parseSocials(raw.organizer_socials);
  const capacity = capacityStatus(raw.current_registrations, raw.max_capacity);
  const locationTBD = isLocationTBD(raw.location);

  // Clean location fields
  let building = raw.location?.building;
  if (building && typeof building === 'string') {
    const b = building.trim();
    const bl = b.toLowerCase();
    if (b === '' || bl === 'null' || bl === 'none' || bl === 'n/a' || b === '—' || bl === 'tbd') {
      building = 'TBD';
    } else {
      building = b;
    }
  } else {
    building = 'TBD';
  }

  const roomNumber = (raw.location?.room_number !== null && raw.location?.room_number !== undefined)
    ? String(raw.location.room_number).trim()
    : null;
  const roomClean = (roomNumber === '' || roomNumber?.toLowerCase() === 'null' || roomNumber?.toLowerCase() === 'none' || roomNumber?.toLowerCase() === 'n/a' || roomNumber === '—')
    ? null
    : roomNumber;

  const floorVal = (raw.location?.floor !== null && raw.location?.floor !== undefined)
    ? Number(raw.location.floor)
    : null;
  const floorClean = isNaN(floorVal) ? null : floorVal;

  return {
    id: raw.id || `evt_unknown_${Math.random()}`,
    title,
    host_club: hostClub,
    contact_email: email,
    start_time: startTime,
    end_time: endTime,
    description,
    location: {
      building,
      room_number: roomClean,
      floor: floorClean,
      coords,
      isTBD: locationTBD,
    },
    current_registrations: typeof raw.current_registrations === 'number' ? raw.current_registrations : 0,
    max_capacity: typeof raw.max_capacity === 'number' ? raw.max_capacity : 0,
    capacity,
    is_cancelled: raw.is_cancelled === true || String(raw.is_cancelled).toLowerCase() === 'true' || raw.is_cancelled === 1 || raw.is_cancelled === '1',
    requires_ticket: raw.requires_ticket === true,
    tags,
    socials,
    created_at: parseTime(raw.created_at),
  };
}

/**
 * Format a Date object for display.
 */
export function formatDate(date) {
  if (!date) return 'Date TBD';
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(date) {
  if (!date) return 'Time TBD';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(date) {
  if (!date) return 'TBD';
  return `${formatDate(date)}, ${formatTime(date)}`;
}
