import { Product } from '../types';

export const seedInitialData = () => {
  // Check if data already exists
  if (localStorage.getItem('products')) {
    return;
  }

  const demoProducts: Product[] = [
    {
      id: '1',
      title: 'iPhone 14 Pro Max',
      description: 'Продам iPhone 14 Pro Max, 256GB, колір Space Black. Стан ідеальний, використовувався 6 місяців. Є всі комплектуючі, коробка, документи.',
      price: 35000,
      category: 'Електроніка',
      condition: 'excellent',
      images: [],
      userId: 'demo1',
      userName: 'Олександр',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Київ',
    },
    {
      id: '2',
      title: 'MacBook Air M2',
      description: 'Ноутбук в ідеальному стані, 2023 року випуску. 8GB RAM, 256GB SSD. Майже не використовувався, є чохол у подарунок.',
      price: 42000,
      category: 'Електроніка',
      condition: 'new',
      images: [],
      userId: 'demo2',
      userName: 'Марія',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Львів',
    },
    {
      id: '3',
      title: 'Диван кутовий',
      description: 'Великий кутовий диван, м\'який та зручний. Колір сірий, механізм розкладання працює ідеально. Є місце для зберігання.',
      price: 12000,
      category: 'Меблі',
      condition: 'used',
      images: [],
      userId: 'demo1',
      userName: 'Олександр',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Київ',
    },
    {
      id: '4',
      title: 'Велосипед гірський',
      description: 'Гірський велосипед Trek, 29 дюймів. 21 швидкість, гідравлічні гальма. Обслужений, готовий до використання.',
      price: 8500,
      category: 'Хобі та спорт',
      condition: 'excellent',
      images: [],
      userId: 'demo3',
      userName: 'Іван',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Одеса',
    },
    {
      id: '5',
      title: 'Пральна машина Samsung',
      description: 'Пральна машина Samsung, завантаження 7 кг. Енергоклас A+++. Працює ідеально, продається у зв\'язку з переїздом.',
      price: 7000,
      category: 'Побутова техніка',
      condition: 'used',
      images: [],
      userId: 'demo2',
      userName: 'Марія',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Харків',
    },
    {
      id: '6',
      title: 'Куртка шкіряна чоловіча',
      description: 'Чоловіча шкіряна куртка, натуральна шкіра. Розмір L. Колір чорний. Носилась дуже мало, як нова.',
      price: 3500,
      category: 'Одяг',
      condition: 'excellent',
      images: [],
      userId: 'demo3',
      userName: 'Іван',
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Дніпро',
    },
  ];

  localStorage.setItem('products', JSON.stringify(demoProducts));
};
