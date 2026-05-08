import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../utils/cn';

type Origin = { x: number; y: number };

type Props = {
  children: React.ReactNode;

  /** Викликається ПІСЛЯ exit-анімації (зазвичай history.back()) */
  onClose: () => void;

  /** popstate/back закриває модалку ззовні: тільки exit-анімація, без onClose */
  closing?: boolean;

  /** викликається після завершення exit-анімації (для popstate/closing snapshot) */
  onClosed?: () => void;

  /** точка “звідки виростає” */
  origin?: Origin | null;

  className?: string;
};

const OPEN_MS = 320;
const CLOSE_MS = 220;

export const ModalPage: React.FC<Props> = ({
  children,
  onClose,
  closing = false,
  onClosed,
  origin,
  className,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'enter' | 'open' | 'exit'>(() => (closing ? 'exit' : 'enter'));
  const closeTimerRef = useRef<number | null>(null);
  const [transformOrigin, setTransformOrigin] = useState<string>('50% 50%');

  // transform-origin relative to panel
  useEffect(() => {
    const el = panelRef.current;
    if (!el || !origin) {
      setTransformOrigin('50% 50%');
      return;
    }

    const raf = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const ox = Math.max(0, Math.min(rect.width, origin.x - rect.left));
      const oy = Math.max(0, Math.min(rect.height, origin.y - rect.top));
      setTransformOrigin(`${ox}px ${oy}px`);
    });

    return () => cancelAnimationFrame(raf);
  }, [origin, phase]);

  const requestClose = () => {
    if (phase === 'exit') return;
    setPhase('exit');
  };

  // enter -> open
  useEffect(() => {
    if (phase !== 'enter') return;
    const t = window.setTimeout(() => setPhase('open'), OPEN_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  // on exit завершення
  useEffect(() => {
    if (phase !== 'exit') return;

    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      if (closing) onClosed?.();
      else {
        onClose();
        onClosed?.();
      }
    }, CLOSE_MS);

    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, [phase, closing, onClose, onClosed]);

  // body scroll lock + Esc
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isExit = phase === 'exit';

  const backdropClass = useMemo(
    () =>
      cn(
        'gmodal-backdrop fixed inset-0 z-50 p-3 sm:p-4 md:p-6 bg-black/10 backdrop-blur-md',
        isExit && 'exit'
      ),
    [isExit]
  );

  const panelClass = useMemo(
    () =>
      cn(
        'gmodal-panel relative h-full w-full overflow-hidden rounded-3xl',
        'border border-white/60 bg-white/75 backdrop-blur-2xl shadow-2xl shadow-black/20',
        isExit && 'exit',
        isExit && 'pointer-events-none',
        className
      ),
    [isExit, className]
  );

  return (
    <div
      className={backdropClass}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div ref={panelRef} className={panelClass} style={{ transformOrigin }}>
        {/* хрестик трохи нижче */}
        <button
          type="button"
          onClick={requestClose}
          className="absolute right-4 top-7 z-20 grid h-11 w-11 place-items-center rounded-full bg-white/70 backdrop-blur border border-white/60 text-slate-700 hover:bg-[#EFE7DC]/90 transition"
          aria-label="Close"
        >
          <svg
             viewBox="0 0 24 24"
             className="h5 w-5"
             fill="none"
             stroke="currentColor"
             strokeWidth="2.4"
             strokeLinecap="round"
            >
             <path d="M6 6l12 12M18 6L6 18" />
            </svg>
        </button>

        <div className="h-full w-full overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};