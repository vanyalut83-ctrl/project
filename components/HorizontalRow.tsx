import React, { useEffect, useRef } from 'react';
import { cn } from '../utils/cn';

type Props = {
  children: React.ReactNode;
  className?: string;
};

export const HorizontalRow: React.FC<Props> = ({ children, className }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;

      // Беремо домінуючу вісь (щоб trackpad теж працював нормально)
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta) return;

      // Швидкість (підкручуй 1.2–2.0 як хочеш)
      const SPEED = 1.8;

      e.preventDefault();
      el.scrollLeft += delta * SPEED;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        'flex gap-3 overflow-x-auto scrollbar-none',
        'scroll-smooth -mx-4 px-4 pb-2',
        className
      )}
    >
      {children}
    </div>
  );
};