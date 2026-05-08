import React, { useMemo } from 'react';
import { cn } from '../utils/cn';

type Props = {
  current: number;
  total: number;
  onChange: (page: number) => void;
};

export const Pagination: React.FC<Props> = ({ current, total, onChange }) => {
  const pages = useMemo(() => {
    if (total <= 1) return [];
    const visible = 5;

    let start = Math.max(1, current - Math.floor(visible / 2));
    let end = start + visible - 1;

    if (end > total) {
      end = total;
      start = Math.max(1, end - visible + 1);
    }

    const arr: (number | '...')[] = [];

    if (start > 1) arr.push(1);
    if (start > 2) arr.push('...');

    for (let p = start; p <= end; p++) arr.push(p);

    if (end < total - 1) arr.push('...');
    if (end < total) arr.push(total);

    return arr;
  }, [current, total]);

  if (!pages.length) return null;

  return (
    <div className="mt-8 pb-6 flex items-center justify-center gap-2">
      {pages.map((p, idx) =>
        p === '...' ? (
          <div key={`dots-${idx}`} className="px-2 text-slate-500">
            …
          </div>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={cn(
              'min-w-10 h-10 px-3 rounded-full border transition',
              'bg-white/55 backdrop-blur border-white/60 text-slate-800 hover:bg-[#EFE7DC]/90',
              current === p && 'bg-white/85 shadow-sm border-white/80 font-semibold'
            )}
          >
            {p}
          </button>
        )
      )}
    </div>
  );
};