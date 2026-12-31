import React, { useEffect, useRef } from 'react';

interface EnterProps {
  from?: 'left' | 'right' | 'up';
  delay?: number; // milliseconds
  className?: string;
  children: React.ReactNode;
}

// Slides its content in the first time it comes on screen.
// The page is always sent complete: only what is still below the screen is hidden, so nothing
// flashes, and search engines, printing and visitors without JavaScript see everything.
export const Enter: React.FC<EnterProps> = ({ from = 'up', delay = 0, className = '', children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.wait = from;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      delete el.dataset.wait;
      observer.disconnect();
    }, { rootMargin: '0px 0px -8% 0px' });
    // The parent, because it does not move and a banner waiting at the side of a swiped row counts too
    observer.observe(el.parentElement || el);
    return () => { observer.disconnect(); delete el.dataset.wait; };
  }, [from]);

  return (
    <div ref={ref} className={'enter ' + className} style={delay ? ({ '--wait': `${delay}ms` } as React.CSSProperties) : undefined}>
      {children}
    </div>
  );
};
