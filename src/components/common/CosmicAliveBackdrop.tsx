import React from 'react';

/**
 * Ambient luminous golden stardust & floating celestial orbit rings layer
 * (pointer-events: none, reduced-motion safe, works on mobile & web).
 */
export const CosmicAliveBackdrop: React.FC = () => {
  return (
    <div className="av-cosmic-ambient-layer no-print" aria-hidden="true">
      <div className="av-ambient-mandala-ring is-one" />
      <div className="av-ambient-mandala-ring is-two" />
      <span className="av-ambient-spark is-s1">✦</span>
      <span className="av-ambient-spark is-s2">✧</span>
      <span className="av-ambient-spark is-s3">✦</span>
      <span className="av-ambient-spark is-s4">✧</span>
      <span className="av-ambient-spark is-s5">✦</span>
      <span className="av-ambient-spark is-s6">✧</span>
    </div>
  );
};
