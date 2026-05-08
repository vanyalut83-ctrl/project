import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useProducts } from './hooks/useProducts';

import { Header } from './components/Header';
import { BottomNav, TabKey } from './components/BottomNav';

import { ProductCard } from './components/ProductCard';
import { ProductMiniCard } from './components/ProductMiniCard';
import { HorizontalRow } from './components/HorizontalRow';

import { ProductForm } from './components/ProductForm';
import { ProductDetails } from './components/ProductDetails';
import { MyProducts } from './components/MyProducts';
import { ModalPage } from './components/ModalPage';

import { LoginForm } from './components/Auth/LoginForm';
import { RegisterForm } from './components/Auth/RegisterForm';

import { Product } from './types';

const LS = {
  searchHistory: 'searchHistory',
  viewed: 'viewedProductIds',
  liked: 'likedProductIds',
} as const;

type Overlay =
  | null
  | 'details'
  | 'productForm'
  | 'myProducts'
  | 'login'
  | 'register'
  | 'liked'
  | 'notifications';

type UiHistoryState = {
  __gmarket: true;
  tab: TabKey;
  overlay: Overlay;
  productId?: string;
  editId?: string;
};

type Origin = { x: number; y: number } | null;

const PAGE_SIZE = 25;

// мінімальна “семантика” для запиту "Електроніка" тощо
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  електроніка: [
    'ноутбук',
    'телефон',
    'планшет',
    'смарт',
    'годинник',
    'смарт-годинник',
    'навушники',
    'камера',
    'монітор',
    'iphone',
    'ipad',
    'macbook',
    'samsung',
    'xiaomi',
  ],
};

function safeParse<T>(val: string | null, fallback: T): T {
  try {
    return val ? (JSON.parse(val) as T) : fallback;
  } catch {
    return fallback;
  }
}

function tokenize(text: string): string[] {
  const stop = new Set([
    'і',
    'й',
    'та',
    'а',
    'але',
    'або',
    'в',
    'у',
    'на',
    'за',
    'до',
    'від',
    'для',
    'про',
    'по',
    'з',
    'із',
    'це',
    'ця',
    'цей',
    'що',
    'the',
    'a',
    'an',
    'and',
    'or',
    'to',
    'in',
    'on',
    'for',
    'of',
    'with',
    'не',
    'як',
    'ти',
    'ви',
    'ми',
    'вони',
    'я',
    'це',
    'є',
    'без',
  ]);

  return text
    .toLowerCase()
    .replace(/['"`’]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && !stop.has(s));
}

function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function computeRecommendedIds(
  all: Product[],
  liked: string[],
  viewed: string[],
  history: string[],
  seed: string
) {
  const likedSet = new Set(liked);
  const viewedSet = new Set(viewed);

  const likedProducts = all.filter((p) => likedSet.has(p.id));
  const viewedProducts = all.filter((p) => viewedSet.has(p.id));

  const tokenBag = [
    ...history.flatMap(tokenize),
    ...viewedProducts.flatMap((p) => tokenize(`${p.title} ${p.description} ${p.category}`)),
    ...likedProducts.flatMap((p) => tokenize(`${p.title} ${p.description} ${p.category}`)),
  ];

  const freq = new Map<string, number>();
  for (const t of tokenBag) freq.set(t, (freq.get(t) || 0) + 1);

  const scored = all.map((p) => {
    const title = p.title.toLowerCase();
    const desc = p.description.toLowerCase();
    const cat = p.category.toLowerCase();

    let score = 0;
    if (likedSet.has(p.id)) score += 3;
    if (viewedSet.has(p.id)) score += 1;

    for (const [t, w] of freq.entries()) {
      if (title.includes(t)) score += 4 * w;
      else if (desc.includes(t)) score += 2 * w;
      else if (cat.includes(t)) score += 2 * w;
    }

    const ageDays = (Date.now() - +new Date(p.createdAt)) / (1000 * 60 * 60 * 24);
    score += Math.max(0, 7 - ageDays) * 0.2;

    const tie = hashStr(p.id + seed) / 2 ** 32;
    return { id: p.id, score, tie };
  });

  scored.sort((a, b) => b.score - a.score || a.tie - b.tie);
  return scored.map((x) => x.id);
}

function originFromTarget(e: React.MouseEvent): Origin {
  const el = e.currentTarget as HTMLElement;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

const IosPagination: React.FC<{
  current: number;
  total: number;
  onChange: (page: number) => void;
}> = ({ current, total, onChange }) => {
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
    <div className="mt-8 pb-6 flex items-center justify-center">
      <div className="rounded-full bg-white/45 backdrop-blur-xl border border-white/60 shadow-sm px-2 py-2 flex items-center gap-1">
        {pages.map((p, idx) =>
          p === '...' ? (
            <div key={`dots-${idx}`} className="px-2 text-slate-500 select-none">
              …
            </div>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              className={[
                'w-10 h-10 rounded-full grid place-items-center text-sm transition',
                'text-slate-800 hover:bg-[#EFE7DC]/90 active:scale-[0.98]',
                p === current ? 'bg-white/80 shadow-sm font-semibold' : 'bg-transparent',
              ].join(' ')}
            >
              {p}
            </button>
          )
        )}
      </div>
    </div>
  );
};

const NotificationsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalPage onClose={onClose}>
    <div className="p-4 sm:p-6 md:p-8">
      <div className="pr-12">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          Сповіщення
        </h2>
        <p className="mt-2 text-slate-600">Поки що тут порожньо.</p>
      </div>
    </div>
  </ModalPage>
);

const LikedModal: React.FC<{
  products: Product[];
  likedIds: string[];
  onToggleLike: (id: string) => void;
  onClose: () => void;
  onOpen: (p: Product) => void;
}> = ({ products, likedIds, onToggleLike, onClose, onOpen }) => (
  <ModalPage onClose={onClose}>
    <div className="p-4 sm:p-6 md:p-8">
      <div className="pr-12">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          Лайкнуті
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Всього: <span className="font-semibold text-slate-900">{products.length}</span>
        </p>
      </div>

      <div className="mt-6">
        {products.length === 0 ? (
          <div className="rounded-3xl bg-white/60 border border-white/60 p-10 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Немає лайкнутих</h3>
            <p className="text-slate-600">Натискай сердечко на оголошеннях — вони зʼявляться тут.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onClick={() => onOpen(p) as any}
                liked={likedIds.includes(p.id)}
                onToggleLike={() => onToggleLike(p.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  </ModalPage>
);

const MainApp: React.FC = () => {
  const { user, logout } = useAuth();
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const activeTabRef = useRef<TabKey>('home');
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const [overlay, setOverlay] = useState<Overlay>(null);
  const overlayRef = useRef<Overlay>(null);
  useEffect(() => {
    overlayRef.current = overlay;
  }, [overlay]);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const selectedProductIdRef = useRef<string | null>(null);
  useEffect(() => {
    selectedProductIdRef.current = selectedProductId;
  }, [selectedProductId]);

  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [modalOrigin, setModalOrigin] = useState<Origin>(null);
  const modalOriginRef = useRef<Origin>(null);
  useEffect(() => {
    modalOriginRef.current = modalOrigin;
  }, [modalOrigin]);

  const [closingDetailsId, setClosingDetailsId] = useState<string | null>(null);
  const [closingDetailsOrigin, setClosingDetailsOrigin] = useState<Origin>(null);
  const internalCloseRef = useRef(false);

  // Пошук: draft (в інпуті), query (застосований)
  const [searchDraft, setSearchDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // paging для Home (і для результатів пошуку теж)
  const [homePage, setHomePage] = useState(1);

  // personalization
  const [likedIds, setLikedIds] = useState<string[]>(
    () => safeParse<string[]>(localStorage.getItem(LS.liked), [])
  );
  const [viewedIds, setViewedIds] = useState<string[]>(
    () => safeParse<string[]>(localStorage.getItem(LS.viewed), [])
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(
    () => safeParse<string[]>(localStorage.getItem(LS.searchHistory), [])
  );

  // stable recommended
  const [recommendedIds, setRecommendedIds] = useState<string[]>([]);
  const seedRef = useRef<string>(String(Date.now()));

  useEffect(() => localStorage.setItem(LS.liked, JSON.stringify(likedIds)), [likedIds]);
  useEffect(() => localStorage.setItem(LS.viewed, JSON.stringify(viewedIds)), [viewedIds]);
  useEffect(() => localStorage.setItem(LS.searchHistory, JSON.stringify(searchHistory)), [searchHistory]);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [products]);

  const selectedProduct = useMemo(
    () => (selectedProductId ? products.find((p) => p.id === selectedProductId) : undefined),
    [products, selectedProductId]
  );

  const editingProduct = useMemo(
    () => (editingProductId ? products.find((p) => p.id === editingProductId) : undefined),
    [products, editingProductId]
  );

  const myProducts = useMemo(() => products.filter((p) => p.userId === user?.id), [products, user]);

  const likedProducts = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return likedIds.map((id) => map.get(id)).filter(Boolean) as Product[];
  }, [products, likedIds]);

  // ----- search results (тільки по searchQuery) -----
  const needles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const set = new Set<string>();
    for (const t of tokenize(q)) set.add(t);
    set.add(q);

    // категорійні розширення
    const expand = CATEGORY_KEYWORDS[q];
    if (expand) for (const w of expand) set.add(w.toLowerCase());

    return [...set].filter(Boolean);
  }, [searchQuery]);

  const searchResults = useMemo(() => {
    if (!needles.length) return [];
    return sortedProducts.filter((p) => {
      const hay = `${p.title} ${p.description} ${p.category}`.toLowerCase();
      return needles.some((n) => hay.includes(n));
    });
  }, [sortedProducts, needles]);

  const isSearchMode = searchQuery.trim().length > 0;
  const homeList = isSearchMode ? searchResults : sortedProducts;

  const homeTotalPages = Math.max(1, Math.ceil(homeList.length / PAGE_SIZE));
  const homePageItems = useMemo(() => {
    const start = (homePage - 1) * PAGE_SIZE;
    return homeList.slice(start, start + PAGE_SIZE);
  }, [homeList, homePage]);

  useEffect(() => {
    setHomePage(1);
  }, [searchQuery]);

  useEffect(() => setHomePage((p) => Math.min(Math.max(1, p), homeTotalPages)), [homeTotalPages]);

  // ----- history helpers -----
  const applyUiState = (st: UiHistoryState) => {
    setActiveTab(st.tab);
    setOverlay(st.overlay ?? null);

    if (st.overlay === 'details') setSelectedProductId(st.productId ?? null);
    else setSelectedProductId(null);

    if (st.overlay === 'productForm') setEditingProductId(st.editId ?? null);
    else setEditingProductId(null);
  };

  const makeState = (tab: TabKey, ov: Overlay, opts?: { productId?: string; editId?: string }): UiHistoryState => {
    const base: UiHistoryState = { __gmarket: true, tab, overlay: ov };
    if (ov === 'details' && opts?.productId) base.productId = opts.productId;
    if (ov === 'productForm' && opts?.editId) base.editId = opts.editId;
    return base;
  };

  const currentAppStateRef = useRef<UiHistoryState>(makeState('home', null));
  useEffect(() => {
    currentAppStateRef.current = makeState(activeTabRef.current, overlay, {
      productId: selectedProductId ?? undefined,
      editId: editingProductId ?? undefined,
    });
  }, [activeTab, overlay, selectedProductId, editingProductId]);

  const commit = (st: UiHistoryState, mode: 'push' | 'replace' = 'push') => {
    if (mode === 'push') history.pushState(st, '');
    else history.replaceState(st, '');
    applyUiState(st);
  };

  const goTab = (tab: TabKey, mode: 'push' | 'replace' = 'push') => {
    setModalOrigin(null);
    commit(makeState(tab, null), mode);
  };

  const openLogin = (tab: TabKey = activeTabRef.current) => commit(makeState(tab, 'login'), 'push');
  const openRegister = (tab: TabKey = activeTabRef.current) => commit(makeState(tab, 'register'), 'push');
  const openMyProducts = () => commit(makeState(activeTabRef.current, 'myProducts'), 'push');
  const openProductForm = (editId?: string) => commit(makeState(activeTabRef.current, 'productForm', { editId }), 'push');
  const openLiked = () => commit(makeState(activeTabRef.current, 'liked'), 'push');
  const openNotifications = () => commit(makeState(activeTabRef.current, 'notifications'), 'push');

  const openDetails = (p: Product, origin: Origin) => {
    setClosingDetailsId(null);
    setModalOrigin(origin);

    setViewedIds((prev) => [p.id, ...prev.filter((x) => x !== p.id)].slice(0, 120));
    commit(makeState(activeTabRef.current, 'details', { productId: p.id }), 'push');
  };

  const closeOverlay = () => {
    internalCloseRef.current = true;
    if ((history.state as UiHistoryState | null)?.__gmarket) history.back();
    else commit(makeState(activeTabRef.current, null), 'replace');
  };

  useEffect(() => {
    const init = makeState('home', null);

    history.replaceState(init, '');
    history.pushState(init, '');
    applyUiState(init);

    const onPop = (e: PopStateEvent) => {
      const st = e.state as UiHistoryState | null;

      if (!st || !st.__gmarket) {
        history.pushState(currentAppStateRef.current, '');
        applyUiState(currentAppStateRef.current);
        return;
      }

      const curOverlay = overlayRef.current;
      const nextOverlay = st.overlay ?? null;

      if (!internalCloseRef.current && curOverlay === 'details' && nextOverlay !== 'details') {
        const pid = selectedProductIdRef.current;
        if (pid) {
          setClosingDetailsId(pid);
          setClosingDetailsOrigin(modalOriginRef.current);
        }
      }

      setModalOrigin(null);
      applyUiState(st);
      internalCloseRef.current = false;
    };

    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // likes
  const toggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev].slice(0, 200)));
  };

  // recommended
  useEffect(() => {
    if (!products.length) return;

    const nextRanked = computeRecommendedIds(products, likedIds, viewedIds, searchHistory, seedRef.current).slice(0, 30);
    setRecommendedIds((prev) => {
      const prevSet = new Set(prev);
      const nextSet = new Set(nextRanked);
      const kept = prev.filter((id) => nextSet.has(id));
      const added = nextRanked.filter((id) => !prevSet.has(id));
      return [...kept, ...added].slice(0, 12);
    });
  }, [products, likedIds, viewedIds, searchHistory]);

  const recommended = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return recommendedIds.map((id) => map.get(id)).filter(Boolean) as Product[];
  }, [products, recommendedIds]);

  const recentlyViewed = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return viewedIds.map((id) => map.get(id)).filter(Boolean) as Product[];
  }, [products, viewedIds]);

  // ----- Search submit / clear -----
  const handleSearchChange = (v: string) => {
    setSearchDraft(v);
    // якщо користувач стер інпут (натиснув X) — виходимо з режиму пошуку і вертаємось на Home
    if (v.trim() === '') {
      setSearchQuery('');
      if (activeTabRef.current !== 'home') goTab('home', 'push');
    }
  };

  const submitSearch = () => {
    const q = searchDraft.trim();
    if (!q) return;

    setSearchQuery(q);

    // локально для рекомендацій/історії
    setSearchHistory((prev) => [q, ...prev.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 30));

    // показуємо результати саме на Home
    if (activeTabRef.current !== 'home') goTab('home', 'push');
    else goTab('home', 'replace');
  };

  // actions
  const handleAddProduct = () => {
    if (!user) {
      commit(makeState('profile', 'login'), 'push');
      return;
    }
    openProductForm(undefined);
  };

  const handleSubmitProduct = (productData: Omit<Product, 'id' | 'createdAt'>) => {
    if (editingProductId) updateProduct(editingProductId, productData);
    else addProduct(productData);
  };

  // ----- UI -----
  const Home = () => (
    <div className="space-y-7">
      {isSearchMode ? (
        <section>
          <div className="mb-4 text-slate-600">
            Результатів: <span className="font-semibold text-slate-900">{homeList.length}</span>
          </div>

          {homeList.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📭</div>
              <h2 className="text-2xl font-bold text-slate-700 mb-2">Нічого не знайдено</h2>
              <p className="text-slate-500">Спробуйте інший запит</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {homePageItems.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onClick={(e) => openDetails(p, originFromTarget(e))}
                    liked={likedIds.includes(p.id)}
                    onToggleLike={() => toggleLike(p.id)}
                  />
                ))}
              </div>

              <IosPagination
                current={homePage}
                total={homeTotalPages}
                onChange={(page) => {
                  setHomePage(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </section>
      ) : (
        <>
          <section>
            <div className="mb-3 flex items-end justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Рекомендовані</h2>
              <div className="text-xs text-slate-600">для вас</div>
            </div>

            {recommended.length ? (
              <HorizontalRow>
                {recommended.map((p) => (
                  <ProductMiniCard
                    key={p.id}
                    product={p}
                    onClick={(e) => openDetails(p, originFromTarget(e))}
                    liked={likedIds.includes(p.id)}
                    onToggleLike={() => toggleLike(p.id)}
                  />
                ))}
              </HorizontalRow>
            ) : (
              <div className="rounded-3xl bg-white border border-black/5 p-5 text-slate-600">
                Поки що немає рекомендацій.
              </div>
            )}
          </section>

          {recentlyViewed.length > 0 && (
            <section>
              <div className="mb-3 flex items-end justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Недавно переглянуті</h2>
              </div>

              <HorizontalRow>
                {recentlyViewed.slice(0, 20).map((p) => (
                  <ProductMiniCard
                    key={p.id}
                    product={p}
                    onClick={(e) => openDetails(p, originFromTarget(e))}
                    liked={likedIds.includes(p.id)}
                    onToggleLike={() => toggleLike(p.id)}
                  />
                ))}
              </HorizontalRow>
            </section>
          )}

          <section>
            <div className="mb-4 text-slate-600">
              Оголошень: <span className="font-semibold text-slate-900">{sortedProducts.length}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {homePageItems.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onClick={(e) => openDetails(p, originFromTarget(e))}
                  liked={likedIds.includes(p.id)}
                  onToggleLike={() => toggleLike(p.id)}
                />
              ))}
            </div>

            <IosPagination
              current={homePage}
              total={homeTotalPages}
              onChange={(page) => {
                setHomePage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </section>
        </>
      )}
    </div>
  );

  const SearchTab = () => (
    <div className="rounded-3xl bg-white/60 border border-white/60 p-6">
      <h2 className="text-xl font-semibold text-slate-900">Пошук</h2>
      <p className="mt-2 text-slate-600">Використайте пошук у верхній панелі.</p>
    </div>
  );

  const Chat = () => (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-black/5">
      <h2 className="text-xl font-semibold">Чат</h2>
      <p className="mt-2 text-slate-600">Скоро додамо повідомлення між покупцем і продавцем.</p>
    </div>
  );

  const Profile = () => (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-black/5">
      <h2 className="text-xl font-semibold">Профіль</h2>

      {!user ? (
        <div className="mt-4 flex flex-col gap-3">
          <button
            onClick={() => openLogin('profile')}
            className="w-full rounded-2xl bg-blue-600 text-white py-3 font-medium hover:bg-blue-700 transition-all duration-200"
          >
            Увійти
          </button>
          <button
            onClick={() => openRegister('profile')}
            className="w-full rounded-2xl bg-slate-100 text-slate-900 py-3 font-medium hover:bg-slate-200 transition-all duration-200"
          >
            Реєстрація
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <div className="rounded-2xl bg-slate-50 border border-black/5 p-4">
            <div className="font-medium text-slate-900">{user.name}</div>
            <div className="text-sm text-slate-600">{user.email}</div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3">
            <button
              onClick={openMyProducts}
              className="w-full rounded-2xl bg-purple-600 text-white py-3 font-medium hover:bg-purple-700 transition-all duration-200"
            >
              Мої оголошення
            </button>

            <button
              onClick={handleAddProduct}
              className="w-full rounded-2xl bg-blue-600 text-white py-3 font-medium hover:bg-blue-700 transition-all duration-200"
            >
              Додати оголошення
            </button>

            <button
              onClick={logout}
              className="w-full rounded-2xl bg-slate-100 text-slate-900 py-3 font-medium hover:bg-slate-200 transition-all duration-200"
            >
              Вийти
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const closingProduct = closingDetailsId ? products.find((p) => p.id === closingDetailsId) : undefined;

  return (
    <div className="min-h-screen text-slate-900 bg-gradient-to-b from-[#F7F2EA] to-[#EFE5D6]">
      <Header
        searchValue={searchDraft}
        onSearchChange={handleSearchChange}
        onSubmitSearch={submitSearch}
        onOpenNotifications={openNotifications}
        onOpenLikes={openLiked}
        onOpenProfile={() => goTab('profile')}
      />

      <main className="w-full px-2 sm:px-3 pt-2 pb-28">
        {activeTab === 'home' && <Home />}
        {activeTab === 'search' && <SearchTab />}
        {activeTab === 'chat' && <Chat />}
        {activeTab === 'profile' && <Profile />}
      </main>

      <BottomNav
        active={activeTab}
        onChange={(tab) => {
          if (tab === 'add') {
            handleAddProduct();
            return;
          }
          goTab(tab);
        }}
      />

      {/* smooth popstate close snapshot (details only) */}
      {closingProduct && (
        <ProductDetails
          key={'closing-' + closingProduct.id}
          product={closingProduct}
          allProducts={products}
          onOpenProduct={(_e, _p) => {}}
          onClose={() => {}}
          likedIds={likedIds}
          onToggleLike={toggleLike}
          origin={closingDetailsOrigin}
          closing={true}
          onClosed={() => {
            setClosingDetailsId(null);
            setClosingDetailsOrigin(null);
          }}
        />
      )}

      {/* overlays */}
      {overlay === 'productForm' && (
        <ProductForm onClose={closeOverlay} onSubmit={handleSubmitProduct} editProduct={editingProduct} />
      )}

      {overlay === 'details' && selectedProduct && (
        <ProductDetails
          key={selectedProduct.id}
          product={selectedProduct}
          allProducts={products}
          likedIds={likedIds}
          onToggleLike={toggleLike}
          onOpenProduct={(e, p) => openDetails(p, originFromTarget(e))}
          onClose={closeOverlay}
          origin={modalOrigin}
        />
      )}

      {overlay === 'myProducts' && user && (
        <MyProducts
          products={myProducts}
          onEdit={(p) => openProductForm(p.id)}
          onDelete={(id) => deleteProduct(id)}
          onClose={closeOverlay}
          onClick={(p) => openDetails(p, null)}
        />
      )}

      {overlay === 'liked' && (
        <LikedModal
          products={likedProducts}
          likedIds={likedIds}
          onToggleLike={toggleLike}
          onClose={closeOverlay}
          onOpen={(p) => openDetails(p, null)}
        />
      )}

      {overlay === 'notifications' && <NotificationsModal onClose={closeOverlay} />}

      {overlay === 'login' && (
        <LoginForm onClose={closeOverlay} onSwitchToRegister={() => openRegister(activeTabRef.current)} />
      )}

      {overlay === 'register' && (
        <RegisterForm onClose={closeOverlay} onSwitchToLogin={() => openLogin(activeTabRef.current)} />
      )}
    </div>
  );
};

const App: React.FC = () => (
  <AuthProvider>
    <MainApp />
  </AuthProvider>
);

export default App;
