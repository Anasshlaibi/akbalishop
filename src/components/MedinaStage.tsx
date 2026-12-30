import React, { useEffect, useRef, useState } from 'react';
import type { MedinaScene } from '../scenes/medina';
import { MarrakechSkyline } from './Marrakech';

// Holds the 3D gate of the medina. The 3D code loads when the section comes near the screen, pauses out
// of view, and falls back to the drawn skyline where 3D is unavailable.
export const MedinaStage: React.FC<{ className?: string }> = ({ className = '' }) => {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'waiting' | 'ready' | 'unavailable'>('waiting');

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    // Visitors who asked their browser to save data get the light drawing
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) { setState('unavailable'); return; }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const host = (el.closest('[data-story]') as HTMLElement) || el;
    let medina: MedinaScene | null = null;
    let gone = false;
    let loading = false;
    let onScreen = false;
    let dragX: number | null = null;
    let look = 0; // where the last drag left the view

    const play = () => {
      if (!medina) return;
      if (onScreen && !document.hidden) medina.start(); else medina.stop();
    };
    const near = new IntersectionObserver(async entries => {
      if (loading || !entries.some(e => e.isIntersecting)) return;
      loading = true;
      near.disconnect();
      try {
        const { createMedina } = await import('../scenes/medina');
        if (gone) return;
        // Built in a quiet moment, never in the middle of a scroll
        await new Promise<void>(done => 'requestIdleCallback' in window ? window.requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 60));
        if (gone) return;
        const built = createMedina(cv, still);
        await built.prepare();
        if (gone) { built.dispose(); return; }
        medina = built;
        medina.resize(el.clientWidth, el.clientHeight);
        setState('ready');
        play();
      } catch {
        if (!gone) setState('unavailable');
      }
    }, { rootMargin: '900px' });
    const visible = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; play(); }, { threshold: 0.15 });
    const size = new ResizeObserver(() => medina?.resize(el.clientWidth, el.clientHeight));
    near.observe(el);
    visible.observe(el);
    size.observe(el);

    const move = (e: PointerEvent) => {
      if (dragX !== null) {
        look = Math.max(-1, Math.min(1, look - (e.clientX - dragX) / 160));
        dragX = e.clientX;
        medina?.point(look, 0);
      } else if (e.pointerType === 'mouse' && !still) {
        const r = host.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 2 - 1;
        const y = ((e.clientY - r.top) / r.height) * 2 - 1;
        look = x;
        medina?.point(x, y);
      }
    };
    const down = (e: PointerEvent) => { if (!still) { dragX = e.clientX; cv.setPointerCapture(e.pointerId); } };
    const up = () => { dragX = null; };
    const lost = (e: Event) => { e.preventDefault(); medina?.stop(); setState('unavailable'); };
    host.addEventListener('pointermove', move);
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', play);

    return () => {
      gone = true;
      near.disconnect();
      visible.disconnect();
      size.disconnect();
      host.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerdown', down);
      cv.removeEventListener('pointerup', up);
      cv.removeEventListener('pointercancel', up);
      cv.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', play);
      medina?.dispose();
    };
  }, []);

  return (
    <div ref={box} className={className} aria-hidden="true">
      <canvas
        ref={canvas}
        className={'block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing ' + (state === 'unavailable' ? 'hidden' : '')}
      />
      {state === 'unavailable' && <MarrakechSkyline className="pointer-events-none absolute bottom-0 right-0 h-48 w-full lg:h-60 lg:w-[200%]" />}
    </div>
  );
};
