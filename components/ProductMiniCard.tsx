import React from 'react';
import { Product } from '../types';
import { cn } from '../utils/cn';

type Props = {
  product: Product;
  onClick: (e: React.MouseEvent) => void;
  liked?: boolean;
  onToggleLike?: () => void;
};

export const ProductMiniCard: React.FC<Props> = ({ product, onClick, liked, onToggleLike }) => {
  return (
    <div
      className={cn(
        'w-56 shrink-0 cursor-pointer',
         'rounded-3xl bg-white border border-black/5 shadow-sm',
         'transition-transform transition-shadow duration-200 ease-out',
         'hover:shadow-md hover:-translate-y-0.5 hover:scale-[1.02]',
          'active:scale-[0.99]'
        )}
      onClick={onClick}
      role="button"
      tabIndex={0}
    >
      <div className="relative h-28 rounded-t-3xl overflow-hidden bg-slate-100">
        {product.images?.length ? (
          <img src={product.images[0]} alt={product.title} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-4xl text-slate-400">📦</div>
        )}

        <div className="absolute top-2 right-2 rounded-full bg-white/75 backdrop-blur px-2 py-1 text-xs font-semibold text-slate-900 border border-white/60">
          {product.price} ₴
        </div>
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="font-semibold text-slate-900 line-clamp-1">{product.title}</div>

          {onToggleLike && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike();
              }}
              className="shrink-0 rounded-full bg-slate-50 border border-black/5 w-9 h-9 grid place-items-center hover:bg-slate-100 transition"
              aria-label="Лайк"
            >
              <span className={liked ? 'text-red-500 text-lg' : 'text-slate-700 text-lg'}>
                {liked ? '♥' : '♡'}
              </span>
            </button>
          )}
        </div>

        <div className="mt-1 text-xs text-slate-600 line-clamp-1">
          {product.category} • {product.location}
        </div>
      </div>
    </div>
  );
};