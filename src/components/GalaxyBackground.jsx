import { useEffect, useRef } from 'react';

export default function GalaxyBackground() {
  const starsLayerRef = useRef(null);
  const cometRef = useRef(null);

  useEffect(() => {
    // Generate Stars
    const starsLayer = starsLayerRef.current;
    if (!starsLayer) return;

    starsLayer.innerHTML = '';
    const count = 100; // default slideDensity value
    const speedFactor = 1.2; // default slideSpeed is Medium, speedFactor is 1.2
    
    const colorTypes = ['white', 'purple', 'blue'];
    const animTypes = ['slow', 'mid', 'fast'];
    
    for (let i = 0; i < count; i++) {
      const star = document.createElement('div');
      const color = colorTypes[Math.floor(Math.random() * colorTypes.length)];
      const anim = animTypes[Math.floor(Math.random() * animTypes.length)];
      
      let size = 2;
      const roll = Math.random();
      if (roll > 0.9) size = 6;
      else if (roll > 0.75) size = 4.5;
      else if (roll > 0.5) size = 3;
      
      let baseDuration = 8;
      if (anim === 'mid') baseDuration = 5;
      if (anim === 'fast') baseDuration = 2.5;
      
      const duration = (baseDuration * speedFactor * (0.8 + Math.random() * 0.4)).toFixed(1);
      const delay = (Math.random() * 8).toFixed(1);
      
      star.className = `star star-${color} twinkle-${anim}`;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.animationDuration = `${duration}s`;
      star.style.animationDelay = `${delay}s`;
      
      starsLayer.appendChild(star);
    }
  }, []);

  useEffect(() => {
    // Comet Animation Loop
    let active = true;
    let cometTimeoutId;
    let currentAnimation;

    const triggerComet = () => {
      if (!active) return;
      const comet = cometRef.current;
      if (!comet) return;

      const W = window.innerWidth;
      const H = window.innerHeight;

      // Select random starting edge: 0 = Left, 1 = Right, 2 = Top, 3 = Bottom
      const startEdge = Math.floor(Math.random() * 4);
      let x1, y1, x2, y2;

      switch (startEdge) {
        case 0: // Left
          x1 = -200;
          y1 = Math.random() * H;
          x2 = W + 200;
          y2 = Math.random() * (H * 0.8) + (H * 0.1);
          break;
        case 1: // Right
          x1 = W + 200;
          y1 = Math.random() * H;
          x2 = -200;
          y2 = Math.random() * (H * 0.8) + (H * 0.1);
          break;
        case 2: // Top
          x1 = Math.random() * W;
          y1 = -200;
          x2 = Math.random() * (W * 0.8) + (W * 0.1);
          y2 = H + 200;
          break;
        case 3: // Bottom
        default:
          x1 = Math.random() * W;
          y1 = H + 200;
          x2 = Math.random() * (W * 0.8) + (W * 0.1);
          y2 = -200;
          break;
      }

      // Calculate angle of movement to rotate tail correctly
      const dx = x2 - x1;
      const dy = y2 - y1;
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      // Reset style and properties
      comet.style.opacity = '0';
      comet.style.transform = `translate3d(${x1}px, ${y1}px, 0) rotate(${angle}deg)`;

      // Flight duration: random between 1200ms and 2200ms
      const duration = Math.random() * 1000 + 1200;

      requestAnimationFrame(() => {
        if (!active) return;
        comet.style.opacity = '1';
        currentAnimation = comet.animate([
          { transform: `translate3d(${x1}px, ${y1}px, 0) rotate(${angle}deg)` },
          { transform: `translate3d(${x2}px, ${y2}px, 0) rotate(${angle}deg)` }
        ], {
          duration: duration,
          easing: 'linear'
        });

        currentAnimation.onfinish = () => {
          comet.style.opacity = '0';
          // Wait 4-6 seconds before triggering next comet
          const nextDelay = Math.random() * 2000 + 4000;
          cometTimeoutId = setTimeout(triggerComet, nextDelay);
        };
      });
    };

    cometTimeoutId = setTimeout(triggerComet, Math.random() * 2000 + 2000);

    return () => {
      active = false;
      if (cometTimeoutId) clearTimeout(cometTimeoutId);
      if (currentAnimation) currentAnimation.cancel();
    };
  }, []);

  return (
    <div className="space-container">
      <div className="nebula-blobs" style={{ opacity: 0.4 }}>
        <div className="nebula nebula-1" />
        <div className="nebula nebula-2" />
        <div className="nebula nebula-3" />
        <div className="nebula nebula-4" />
      </div>
      <div className="stars-layer" ref={starsLayerRef} />
      <div className="comet" ref={cometRef} />
      <div className="noise-overlay" />
    </div>
  );
}
