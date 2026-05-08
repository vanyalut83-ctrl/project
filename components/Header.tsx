import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

type Props = {
  searchValue: string;
  onSearchChange: (v: string) => void;
  onSubmitSearch: () => void;

  onOpenNotifications: () => void;
  onOpenLikes: () => void;
  onOpenProfile: () => void;
};

const IconBtn: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }> = ({
  className,
  label,
  ...props
}) => (
  <button
    type="button"
    aria-label={label}
    className={cn(
      'h-11 w-11 rounded-full grid place-items-center',
      'bg-white/45 backdrop-blur-xl border border-white/60 shadow-sm',
      'text-slate-800 hover:bg-[#EFE7DC]/90 transition',
      'active:scale-[0.98]',
      className
    )}
    {...props}
  />
);

export const Header: React.FC<Props> = ({
  searchValue,
  onSearchChange,
  onSubmitSearch,
  onOpenNotifications,
  onOpenLikes,
  onOpenProfile,
}) => {
  const { user } = useAuth();

  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, [searchOpen]);

  const profileLabel = user?.name?.trim()?.[0]?.toUpperCase();

  return (
    <header className="sticky top-0 z-40">
      <div className="w-full px-2 sm:px-3 pt-4 pb-3">
        <div className="flex items-center gap-2">
          {/* Brand left */}
          <div className="min-w-fit">
            <h1 className="font-brand text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">
              <span className="text-blue-600">G</span>
              <span className="text-slate-900">Маркет</span>
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Search input (expands) */}
            <div
              className={cn(
                'overflow-hidden',
                'transition-all duration-300 ease-out',
                searchOpen ? 'max-w-[380px] opacity-100' : 'max-w-0 opacity-0'
              )}
            >
              <div className="h-11 w-[320px] sm:w-[380px] rounded-full bg-white/45 backdrop-blur-xl border border-white/60 shadow-sm flex items-center px-3 gap-2">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>

                <input
                  ref={inputRef}
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSubmitSearch();
                    if (e.key === 'Escape') setSearchOpen(false);
                  }}
                  placeholder="Пошук…"
                  className="w-full bg-transparent outline-none text-slate-900 placeholder:text-slate-500"
                />

                {searchValue && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="h-8 w-8 rounded-full hover:bg-white/60 transition grid place-items-center text-slate-700"
                    aria-label="Clear"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <IconBtn label="Сповіщення" onClick={onOpenNotifications}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 17H9" />
                <path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7" />
              </svg>
            </IconBtn>

            {/* Search toggle (не буде “відкриватись знову”) */}
            <IconBtn label="Пошук" onClick={() => setSearchOpen((v) => !v)}>
              {searchOpen ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              )}
            </IconBtn>

            <IconBtn label="Лайкнуті" onClick={onOpenLikes}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 21s-7-4.35-9.5-8.5C.5 9 2.5 5.5 6 5.5c2 0 3.5 1.2 6 3.7 2.5-2.5 4-3.7 6-3.7 3.5 0 5.5 3.5 3.5 7-2.5 4.15-9.5 8.5-9.5 8.5Z" />
              </svg>
            </IconBtn>

            <IconBtn label="Профіль" onClick={onOpenProfile}>
              {profileLabel ? (
                <div className="h-7 w-7 rounded-full bg-blue-600 text-white font-semibold grid place-items-center text-sm">
                  {profileLabel}
                </div>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21a8 8 0 10-16 0" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
              )}
            </IconBtn>
          </div>
        </div>
      </div>
    </header>
  );
};