import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface RailProps {
  children: React.ReactNode;
  grid?: boolean; // show every card as a grid on computers
  resetKey?: string; // goes back to the first card when this changes (e.g. another tab)
}

// Row of product cards: swipe on touch screens, arrows on computers
export const Rail: React.FC<RailProps> = ({ children, grid, resetKey }) => {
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

  const move = (direction: number) => {
    const el = ref.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  const arrow = 'absolute top-[42%] z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black text-white shadow-premium transition hover:bg-brand hover:text-black disabled:pointer-events-none disabled:opacity-0 lg:flex ';

  return (
    <div className="relative">
      <div ref={ref} onScroll={measure} className={'rail' + (grid ? ' rail-grid' : '')}>{children}</div>
      <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="Produits précédents" className={arrow + '-left-5'}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="Produits suivants" className={arrow + '-right-5'}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
};
