import { useState, useEffect, useMemo } from 'react';
import { getAllClubs } from '../hooks/useEvents';

function AnimatedNumber({ value, suffix = '', prefix = '' }) {
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    const end = parseInt(value, 10);
    if (isNaN(end) || end <= 0) {
      setDisplayVal(value);
      return;
    }

    let active = true;
    const duration = 1200; // Animation duration in ms
    const startTime = performance.now();

    const updateNumber = (now) => {
      if (!active) return;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing out quad
      const easeProgress = progress * (2 - progress);
      const current = Math.floor(easeProgress * end);
      
      setDisplayVal(current);

      if (progress < 1) {
        requestAnimationFrame(updateNumber);
      } else {
        setDisplayVal(end);
      }
    };

    requestAnimationFrame(updateNumber);
    return () => {
      active = false;
    };
  }, [value]);

  const formatted = typeof displayVal === 'number' 
    ? displayVal.toLocaleString('en-IN') 
    : displayVal;

  return (
    <span className="stats-number">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export default function StatsCounters({ events }) {
  const stats = useMemo(() => {
    const totalEvents = events.length;
    const activeEvents = events.filter(e => !e.is_cancelled).length;
    const uniqueClubs = getAllClubs(events).length;
    const totalRegs = events.reduce((sum, e) => sum + (e.current_registrations || 0), 0);

    return [
      {
        id: 'total',
        label: 'Total Campus Events',
        value: totalEvents,
        suffix: '+',
        color: 'cyan',
        icon: (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        ),
      },
      {
        id: 'active',
        label: 'Active Right Now',
        value: activeEvents,
        suffix: '',
        color: 'emerald',
        icon: (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
        ),
      },
      {
        id: 'clubs',
        label: 'Participating Clubs',
        value: uniqueClubs,
        suffix: '',
        color: 'violet',
        icon: (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        ),
      },
      {
        id: 'registrations',
        label: 'Student Registrations',
        value: totalRegs,
        suffix: '',
        color: 'pink',
        icon: (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        ),
      },
    ];
  }, [events]);

  return (
    <div className="stats-counters-container reveal-in">
      {stats.map((stat) => (
        <div key={stat.id} className={`stats-card stats-glow-${stat.color}`}>
          <div className="stats-card-header">
            <span className={`stats-icon-wrap icon-${stat.color}`}>{stat.icon}</span>
            <span className="stats-label">{stat.label}</span>
          </div>
          <div className="stats-card-body">
            <AnimatedNumber value={stat.value} suffix={stat.suffix} />
          </div>
          <div className="stats-card-glow" />
        </div>
      ))}
    </div>
  );
}
