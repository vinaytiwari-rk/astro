import { useEffect } from 'react';

/**
 * Attaches lightweight IntersectionObserver scroll-reveal + alive entrance transitions
 * to visible cards and panels across views cleanly.
 */
export function useScrollReveal(triggerKey: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    if (window.innerWidth < 1024) return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const selector =
      '.mob-section-card, .av-drik-panel, .av-medini-workspace-card, .av-medini-card, .av-as-directory, .card, .av-drik-slot-card';
    const els = Array.from(document.querySelectorAll<HTMLElement>(selector));
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('av-in-view');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -12px 0px' }
    );

    const revealVisible = () => {
      const vh = window.innerHeight || 800;
      els.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 40 && rect.bottom > -40) {
          el.classList.add('av-in-view');
        } else if (!el.classList.contains('av-in-view')) {
          el.classList.add('av-scroll-reveal');
          el.style.setProperty('--av-stagger', `${Math.min(idx, 8) * 35}ms`);
          obs.observe(el);
        }
      });
    };

    const rafId = window.requestAnimationFrame(revealVisible);
    const fallbackTimer = window.setTimeout(() => {
      els.forEach((el) => el.classList.add('av-in-view'));
    }, 900);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
      obs.disconnect();
    };
  }, [triggerKey]);
}
