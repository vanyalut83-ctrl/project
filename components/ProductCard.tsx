import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: (e: React.MouseEvent) => void;

  // лишаємо на майбутнє (керування в деталях/профілі)
  onEdit?: () => void;
  onDelete?: () => void;
  isOwner?: boolean;

  liked?: boolean;
  onToggleLike?: () => void;
}

const conditionLabels: Record<Product['condition'], string> = {
  new: 'Новий',
  excellent: 'Відмінний',
  used: 'Б/У',
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onClick,
  liked,
  onToggleLike,
}) => {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden cursor-pointer
      transition-transform transition-shadow duration-200 ease-out
      hover:shadow-md hover:-translate-y-0.5 hover:scale-[1.01]
      active:scale-[0.99]"
    >
      <div className="relative h-48 bg-gray-200">
        {product.images.length > 0 ? (
          <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">
            📦
          </div>
        )}

        {/* price badge (як у mini) */}
        <div className="absolute top-3 right-3 rounded-full bg-white/75 backdrop-blur px-2.5 py-1 text-xs font-semibold text-slate-900 border border-white/60">
          {product.price} ₴
        </div>
      </div>

      <div className="p-4">
        {/* title row + like справа */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold line-clamp-1">{product.title}</h3>

          {onToggleLike && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike();
              }}
              className="shrink-0 rounded-full bg-slate-50 border border-black/5 w-10 h-10 grid place-items-center hover:bg-slate-100 transition"
              aria-label="Лайк"
            >
              <span className={liked ? 'text-red-500 text-xl' : 'text-slate-700 text-xl'}>
                {liked ? '♥' : '♡'}
              </span>
            </button>
          )}
        </div>

        <p className="text-gray-600 text-sm mt-2 mb-2 line-clamp-2">{product.description}</p>

        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
          <span className="bg-gray-100 px-2 py-1 rounded">{product.category}</span>
          <span className="bg-green-100 text-green-700 px-2 py-1 rounded">
            {conditionLabels[product.condition]}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">📍 {product.location}</span>
          <span className="text-gray-400">{product.userName}</span>
        </div>
      </div>
    </div>
  );
};