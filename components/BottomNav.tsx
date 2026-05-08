import React, { useMemo, useState } from 'react';
import { cn } from '../utils/cn';

export type TabKey = 'home' | 'search' | 'add' | 'chat' | 'profile';

type Props = {
  active: TabKey;
  onChange: (tab: TabKey) => void;
};

const labels: Record<TabKey, string> = {
  home: 'Головна',
  search: 'Пошук',
  add: 'Додати',
  chat: 'Чат',
  profile: 'Профіль',
};

const Icon: React.FC<{ name: TabKey; active?: boolean }> = ({ name, active }) => {
  const cls = cn('h-6 w-6 transition-colors', active ? 'text-blue-600' : 'text-slate-700');

  switch (name) {
    case 'home':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-10.5Z" />
        </svg>
      );
    case 'search':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      );
    case 'add':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'chat':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
        </svg>
      );
    case 'profile':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21a8 8 0 1 0-16 0" />
          <circle cx="12" cy="8" r="4" />
        </svg>
      );
  }
};

export const BottomNav: React.FC<Props> = ({ active, onChange }) => {
  const items: TabKey[] = useMemo(() => ['home', 'search', 'add', 'chat', 'profile'], []);
  const [hovered, setHovered] = useState<TabKey | null>(null);

  const indicatorTab = hovered ?? active;
  const idx = Math.max(0, items.indexOf(indicatorTab));

  return (
    <div className="fixed inset-x-0 bottom-0 z-50">
      <div className="mx-auto max-w-6xl px-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
        <div
          onMouseLeave={() => setHovered(null)}
          className="mx-auto w-full max-w-[520px] rounded-[28px] bg-white/50 backdrop-blur-2xl border border-white/60 shadow-lg shadow-black/10 px-2 py-2"
        >
          <div className="relative grid grid-cols-5 gap-1">
            {/* sliding hover/active background */}
            <div
              className={cn(
                'absolute top-0 left-0 h-full w-[20%] rounded-2xl',
                'bg-[#F0E7DA]/70 border border-white/60',
                'backdrop-blur-xl',
                'transition-transform duration-300 ease-out'
              )}
              style={{ transform: `translateX(${idx * 100}%)` }}
            />

            {items.map((key) => {
              const isActive = active === key;
              const isAdd = key === 'add';

              return (
                <button
                  key={key}
                  type="button"
                  onMouseEnter={() => setHovered(key)}
                  onFocus={() => setHovered(key)}
                  onClick={() => onChange(key)}
                  className={cn(
                    'relative z-10 select-none rounded-2xl px-2 py-2 transition',
                    'active:scale-[0.98]',
                    'outline-none'
                  )}
                >
                  <div className={cn('flex flex-col items-center justify-center gap-1', isAdd && 'py-0.5')}>
                    <div className={cn(isAdd && 'rounded-2xl bg-blue-600/10 px-3 py-2')}>
                      <Icon name={key} active={isActive} />
                    </div>
                    <div className={cn('text-[11px] leading-none transition-colors', isActive ? 'text-blue-600 font-medium' : 'text-slate-700')}>
                      {labels[key]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};