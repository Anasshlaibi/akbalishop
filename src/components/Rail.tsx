import React, { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PAUSE_MS = 5000;

interface RailProps {
  children: React.ReactNode;
  auto?: boolean; // moves on by itself, one card at a time
  grid?: boolean; // show every card as a grid on computers
  resetKey?: string; // goes back to the first card when this changes (e.g. another tab)
}

// Row of product cards: swipe on touch screens, arrows on computers
export const Rail: React.FC<RailProps> = ({ children, auto, grid, resetKey }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const measure = () => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    setEdge(prev => (prev.start === start && prev.end === end ? prev : { start, end }));
  };

  useEffect(() => { ref.current?.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior }); }, [resetKey]);
  useEffect(measure);
  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Moves only while it is on screen and nobody is using it. A swipe or an arrow stops it for good
  const isBusy = useRef(false);
  const [isStopped, setIsStopped] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!auto || isStopped || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const step = () => {
      const card = el.firstElementChild as HTMLElement | null;
      if (isBusy.current || document.hidden || !card) return;
      const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      if (atEnd) el.scrollTo({ left: 0, behavior: 'smooth' });
      else el.scrollBy({ left: card.offsetWidth + gap, behavior: 'smooth' });
    };
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(step, PAUSE_MS);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => { observer.disconnect(); window.clearInterval(timer); };
  }, [auto, isStopped, resetKey]);

  const move = (direction: number) => {
    const el = ref.current;
    setIsStopped(true);
    el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  const arrow = 'absolute top-[42%] z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black text-white shadow-premium transition hover:bg-brand hover:text-black disabled:pointer-events-none disabled:opacity-0 lg:flex ';

  return (
    <div
      className="relative"
      onTouchStart={() => setIsStopped(true)}
      onMouseEnter={() => { isBusy.current = true; }}
      onMouseLeave={() => { isBusy.current = false; }}
      onFocus={() => { isBusy.current = true; }}
      onBlur={() => { isBusy.current = false; }}
    >
      <div ref={ref} onScroll={measure} className={'rail' + (grid ? ' rail-grid' : '')}>{children}</div>
      <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label={t('Produits précédents')} className={arrow + '-left-5'}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label={t('Produits suivants')} className={arrow + '-right-5'}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
};
