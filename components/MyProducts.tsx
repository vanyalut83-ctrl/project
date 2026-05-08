import React from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { ModalPage } from './ModalPage';

interface MyProductsProps {
  title?: string;
  emptyTitle?: string;
  emptyText?: string;

  products: Product[];
  onClose: () => void;
  onClick: (product: Product) => void;

  // опціонально (для “Мої оголошення”)
  onEdit?: (product: Product) => void;
  onDelete?: (id: string) => void;
}

export const MyProducts: React.FC<MyProductsProps> = ({
  title = 'Мої оголошення',
  emptyTitle = 'У вас поки немає оголошень',
  emptyText = 'Додайте своє перше оголошення!',
  products,
  onEdit,
  onDelete,
  onClose,
  onClick,
}) => {
  return (
    <ModalPage onClose={onClose}>
      <div className="p-4 sm:p-6 md:p-8">
        <div className="pr-12">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Всього: <span className="font-semibold text-slate-900">{products.length}</span>
          </p>
        </div>

        <div className="mt-6">
          {products.length === 0 ? (
            <div className="rounded-3xl bg-white/60 border border-white/60 p-10 text-center">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">{emptyTitle}</h3>
              <p className="text-slate-600">{emptyText}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClick(product);
                  }}
                  onEdit={onEdit ? () => onEdit(product) : undefined}
                  onDelete={onDelete ? () => onDelete(product.id) : undefined}
                  isOwner={!!onEdit || !!onDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalPage>
  );
};