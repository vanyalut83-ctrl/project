import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { ModalPage } from './ModalPage';

interface ProductFormProps {
  onClose: () => void;
  onSubmit: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  editProduct?: Product;

  origin?: { x: number; y: number } | null;
  closing?: boolean;
  onClosed?: () => void;
}

const categories = [
  'Електроніка',
  'Одяг',
  'Меблі',
  'Транспорт',
  'Нерухомість',
  'Хобі та спорт',
  'Побутова техніка',
  'Інше',
];

export const ProductForm: React.FC<ProductFormProps> = ({
  onClose,
  onSubmit,
  editProduct,
  origin,
  closing,
  onClosed,
}) => {
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [condition, setCondition] = useState<'new' | 'used' | 'excellent'>('new');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    if (editProduct) {
      setTitle(editProduct.title);
      setDescription(editProduct.description);
      setPrice(editProduct.price.toString());
      setCategory(editProduct.category);
      setCondition(editProduct.condition);
      setLocation(editProduct.location);
      setImages(editProduct.images);
    } else {
      setTitle('');
      setDescription('');
      setPrice('');
      setCategory(categories[0]);
      setCondition('new');
      setLocation('');
      setImages([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editProduct?.id]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    onSubmit({
      title,
      description,
      price: parseFloat(price),
      category,
      condition,
      location,
      images,
      userId: user.id,
      userName: user.name,
    });

    onClose();
  };

  return (
    <ModalPage
      onClose={onClose}
      origin={origin}
      closing={closing}
      onClosed={onClosed}
    >
      <div className="p-4 sm:p-6 md:p-8">
        <div className="pr-12">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            {editProduct ? 'Редагувати оголошення' : 'Додати оголошення'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Заповніть поля нижче. Обовʼязкові позначені *
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
            <label className="block text-slate-800 mb-2 font-medium">Назва товару *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-white/70 bg-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
              required
            />
          </div>

          <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
            <label className="block text-slate-800 mb-2 font-medium">Опис *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 rounded-2xl border border-white/70 bg-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <label className="block text-slate-800 mb-2 font-medium">Ціна (₴) *</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                min="0"
                step="0.01"
                className="w-full px-4 py-3 rounded-2xl border border-white/70 bg-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                required
              />
            </div>

            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <label className="block text-slate-800 mb-2 font-medium">Категорія *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-white/70 bg-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                required
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <label className="block text-slate-800 mb-2 font-medium">Стан *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as 'new' | 'used' | 'excellent')}
                className="w-full px-4 py-3 rounded-2xl border border-white/70 bg-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                required
              >
                <option value="new">Новий</option>
                <option value="excellent">Відмінний</option>
                <option value="used">Б/У</option>
              </select>
            </div>

            <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
              <label className="block text-slate-800 mb-2 font-medium">Місцезнаходження *</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Місто"
                className="w-full px-4 py-3 rounded-2xl border border-white/70 bg-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                required
              />
            </div>
          </div>

          <div className="rounded-3xl bg-white/60 border border-white/60 p-5">
            <label className="block text-slate-800 mb-2 font-medium">Фото</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="w-full px-4 py-3 rounded-2xl border border-white/70 bg-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
            />

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                {images.map((img, index) => (
                  <div key={index} className="relative">
                    <img src={img} alt={`Preview ${index}`} className="w-full h-28 object-cover rounded-2xl" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 rounded-full bg-white/75 backdrop-blur border border-white/60 w-9 h-9 grid place-items-center text-xl leading-none text-slate-700 hover:bg-[#EFE7DC]/90 transition"
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="submit"
              className="w-full rounded-2xl bg-blue-600 text-white py-3 font-medium hover:bg-blue-700 transition-all duration-200"
            >
              {editProduct ? 'Зберегти зміни' : 'Додати оголошення'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl bg-white/70 border border-white/60 text-slate-900 py-3 font-medium hover:bg-[#EFE7DC]/90 transition-all duration-200"
            >
              Скасувати
            </button>
          </div>
        </form>
      </div>
    </ModalPage>
  );
};