import React, { useMemo, useState } from 'react';
import { Product } from '../types';
import { ModalPage } from './ModalPage';
import { HorizontalRow } from './HorizontalRow';
import { ProductMiniCard } from './ProductMiniCard';

interface ProductDetailsProps {
  product: Product;
  allProducts: Product[];
  onOpenProduct: (e: React.MouseEvent, product: Product) => void;
  onClose: () => void;

  likedIds?: string[];
  onToggleLike?: (id: string) => void;

  origin?: { x: number; y: number } | null;
  closing?: boolean;
  onClosed?: () => void;
}

const conditionLabels: Record<Product['condition'], string> = {
  new: 'Новий',
  excellent: 'Відмінний',
  used: 'Б/У',
};

function tokenize(text: string): string[] {
  const stop = new Set([
    'і','й','та','а','але','або','в','у','на','за','до','від','для','про','по','з','із','це','ця','цей','що',
    'the','a','an','and','or','to','in','on','for','of','with',
    'не','як','ти','ви','ми','вони','я','це','є','без'
  ]);

  return text
    .toLowerCase()
    .replace(/['"`’]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map(s => s.trim())
    .filter(s => s.length >= 3 && !stop.has(s));
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  product,
  allProducts,
  onOpenProduct,
  onClose,
  likedIds = [],
  onToggleLike,
  origin,
  closing,
  onClosed,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const images = product.images ?? [];
  const hasImages = images.length > 0;

  const nextImage = () => {
    if (!hasImages) return;
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = () => {
    if (!hasImages) return;
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const similar = useMemo(() => {
    const baseTokens = new Set(tokenize(`${product.title} ${product.description} ${product.category}`));

    return allProducts
      .filter((p) => p.id !== product.id)
      .map((p) => {
        let score = 0;
        if (p.category === product.category) score += 10;

        const tokens = tokenize(`${p.title} ${p.description} ${p.category}`);
        let overlap = 0;
        for (const t of tokens) if (baseTokens.has(t)) overlap++;
        score += overlap * 2;

        if (p.condition === product.condition) score += 1;

        const ageDays = (Date.now() - +new Date(p.createdAt)) / (1000 * 60 * 60 * 24);
        score += Math.max(0, 6 - ageDays) * 0.2;

        return { p, score };
      })
      .sort((a, b) => b.score - a.score)
      .map((x) => x.p)
      .slice(0, 12);
  }, [allProducts, product]);

  const isLiked = likedIds.includes(product.id);

  return (
    <ModalPage onClose={onClose} origin={origin} closing={closing} onClosed={onClosed}>
      <div className="p-4 sm:p-6 md:p-8">
        <div className="pr-12">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            {product.title}
          </h2>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-5">
          {/* LEFT: image */}
          <div className="rounded-3xl bg-white/60 border border-white/60 overflow-hidden">
            <div className="relative aspect-[16/10] bg-slate-100">
              {hasImages ? (
                <img
                  src={images[currentImageIndex]}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-slate-400 text-8xl">
                  📦
                </div>
              )}

              {/* Like on photo: bottom-right */}
              {onToggleLike && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleLike(product.id);
                  }}
                  className="absolute right-3 bottom-3 z-10 rounded-full bg-white/75 backdrop-blur border border-white/60 w-12 h-12 grid place-items-center hover:bg-white/90 transition"
                  aria-label="Лайк"
                >
                  <span className={isLiked ? 'text-red-500 text-2xl' : 'text-slate-700 text-2xl'}>
                    {isLiked ? '♥' : '♡'}
                  </span>
                </button>
              )}

              {hasImages && images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/70 backdrop-blur border border-white/60 px-3 py-2 hover:bg-[#EFE7DC]/90 transition"
                    aria-label="Previous image"
                  >
                    ←
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/70 backdrop-blur border border-white/60 px-3 py-2 hover:bg-[#EFE7DC]/90 transition"
                    aria-label="Next image"
                  >
                    →
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT: meta */}
          <div className="space-y-4">
            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="text-3xl sm:text-4xl font-semibold text-slate-900">
                  {product.price} ₴
                </div>
                <span className="rounded-full bg-white/70 border border-white/60 px-3 py-1 text-xs font-medium text-slate-800">
                  {product.category}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#EFE7DC]/80 border border-white/60 px-3 py-1 text-xs font-medium text-slate-800">
                  {conditionLabels[product.condition]}
                </span>
                <span className="rounded-full bg-white/70 border border-white/60 px-3 py-1 text-xs font-medium text-slate-700">
                  📅 {new Date(product.createdAt).toLocaleDateString('uk-UA')}
                </span>
              </div>
            </div>

            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <h3 className="text-base font-semibold text-slate-900">Опис</h3>
              <p className="mt-2 text-slate-700 whitespace-pre-wrap leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <h3 className="text-base font-semibold text-slate-900">Місцезнаходження</h3>
              <p className="mt-2 text-slate-700">📍 {product.location}</p>
            </div>

            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <h3 className="text-base font-semibold text-slate-900">Продавець</h3>
              <p className="mt-2 text-slate-700">👤 {product.userName}</p>
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <section className="mt-7">
            <div className="mb-3 flex items-end justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Схожі товари</h3>
            </div>

            <HorizontalRow>
              {similar.map((p) => (
                <ProductMiniCard
                  key={p.id}
                  product={p}
                  onClick={(e) => onOpenProduct(e, p)}
                  liked={likedIds.includes(p.id)}
                  onToggleLike={onToggleLike ? () => onToggleLike(p.id) : undefined}
                />
              ))}
            </HorizontalRow>
          </section>
        )}
      </div>
    </ModalPage>
  );
};