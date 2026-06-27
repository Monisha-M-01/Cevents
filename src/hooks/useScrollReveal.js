import { useEffect } from 'react';

/**
 * Custom hook to trigger fade/slide-in scroll reveal animations
 * using the IntersectionObserver API.
 * 
 * @param {any} dependency Re-run observer when this dependency changes (e.g. lists/filters)
 */
export default function useScrollReveal(dependency) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            // Unobserve once revealed to keep layout performant
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05, // Trigger as soon as 5% is visible
        rootMargin: '0px 0px -30px 0px', // Trigger slightly before fully in view
      }
    );

    // Find all elements with class 'reveal-in'
    const elements = document.querySelectorAll('.reveal-in');
    elements.forEach((el) => {
      // If it is already in viewport before observer loads, just add revealed
      const rect = el.getBoundingClientRect();
      const inViewport = rect.top >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight);
      if (inViewport) {
        el.classList.add('revealed');
      } else {
        observer.observe(el);
      }
    });

    return () => {
      elements.forEach((el) => {
        try {
          observer.unobserve(el);
        } catch (e) {
          // Element might be already unmounted
        }
      });
      observer.disconnect();
    };
  }, [dependency]);
}
