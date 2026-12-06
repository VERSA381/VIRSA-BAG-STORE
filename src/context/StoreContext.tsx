import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_STORE_SETTINGS,
} from '../data/seedData';
import {
  checkIsAdmin,
  getVariationLiveStock,
  seedInitialCatalogIfEmpty,
  subscribeCategories,
  subscribeProducts,
  subscribeReviews,
  subscribeStoreSettings,
  upsertUserProfile,
} from '../services/firestoreService';
import type {
  CartItem,
  Category,
  Order,
  Product,
  ProductVariation,
  Review,
  StoreSettings,
} from '../types';

const CART_STORAGE_KEY = 'virsa_cart_v1';
const LAST_ORDER_STORAGE_KEY = 'virsa_last_order_v1';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  products: Product[];
  isCatalogSeeded: boolean;
  categories: Category[];
  storeSettings: StoreSettings;
  reviews: Review[];
  loadingCatalog: boolean;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  shippingCost: number;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variation: ProductVariation, quantity?: number) => boolean;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;

  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  lastConfirmedOrder: Order | null;
  setLastConfirmedOrder: (order: Order | null) => void;

  route: string;
  navigate: (hashPath: string) => void;

  formatPrice: (amount: number) => string;
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readPersistedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readPersistedLastOrder(): Order | null {
  try {
    const raw = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Order;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [liveProducts, setLiveProducts] = useState<Product[] | null>(null);
  const [liveCategories, setLiveCategories] = useState<Category[] | null>(null);
  const [liveSettings, setLiveSettings] = useState<StoreSettings | null>(null);
  const [liveReviews, setLiveReviews] = useState<Review[] | null>(null);
  const [productsLoaded, setProductsLoaded] = useState<boolean>(false);
  const [categoriesLoaded, setCategoriesLoaded] = useState<boolean>(false);
  const [reviewsLoaded, setReviewsLoaded] = useState<boolean>(false);

  const loadingCatalog = !productsLoaded || !categoriesLoaded;

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const [cart, setCart] = useState<CartItem[]>(readPersistedCart);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lastConfirmedOrder, setLastConfirmedOrderState] = useState<Order | null>(
    readPersistedLastOrder,
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [route, setRoute] = useState<string>(() => window.location.hash || '#/');

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash || '#/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((hashPath: string) => {
    const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
    if (window.location.hash === normalized) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = normalized;
    }
  }, []);

  const notify = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const adminStatus = await checkIsAdmin(firebaseUser);
        setIsAdmin(adminStatus);
        upsertUserProfile(firebaseUser).catch((err) => console.error(err));
        if (adminStatus) {
          seedInitialCatalogIfEmpty(false)
            .then((seeded) => {
              if (seeded) {
                notify('Initial VIRSA catalog synced to live database.', 'success');
              }
            })
            .catch((err) => console.error(err));
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [notify]);

  // Firestore real-time catalog listeners
  useEffect(() => {
    const unsubProducts = subscribeProducts(
      (items) => {
        setLiveProducts(items);
        setProductsLoaded(true);
      },
      () => {
        setProductsLoaded(true);
      },
    );
    const unsubCategories = subscribeCategories(
      (items) => {
        setLiveCategories(items);
        setCategoriesLoaded(true);
      },
      () => {
        setCategoriesLoaded(true);
      },
    );
    const unsubSettings = subscribeStoreSettings((settings) => {
      setLiveSettings(settings);
    });
    const unsubReviews = subscribeReviews(
      (items) => {
        setLiveReviews(items);
        setReviewsLoaded(true);
      },
      () => {
        setReviewsLoaded(true);
      },
    );

    return () => {
      unsubProducts();
      unsubCategories();
      unsubSettings();
      unsubReviews();
    };
  }, []);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota issues
    }
  }, [cart]);

  const setLastConfirmedOrder = useCallback((order: Order | null) => {
    setLastConfirmedOrderState(order);
    try {
      if (order) {
        localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
      } else {
        localStorage.removeItem(LAST_ORDER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const hasInitializedDatabase = Boolean(
    liveSettings ||
      (liveProducts && liveProducts.length > 0) ||
      (liveCategories && liveCategories.length > 0),
  );
  const isCatalogSeeded = Boolean(liveProducts && liveProducts.length > 0);

  const products = useMemo(() => {
    if (!productsLoaded) return [];
    if (liveProducts && (liveProducts.length > 0 || hasInitializedDatabase)) {
      return liveProducts;
    }
    return SEED_PRODUCTS;
  }, [productsLoaded, liveProducts, hasInitializedDatabase]);

  const categories = useMemo(() => {
    if (!categoriesLoaded) return [];
    if (liveCategories && (liveCategories.length > 0 || hasInitializedDatabase)) {
      return liveCategories;
    }
    return SEED_CATEGORIES;
  }, [categoriesLoaded, liveCategories, hasInitializedDatabase]);

  const storeSettings = useMemo(
    () => liveSettings ?? SEED_STORE_SETTINGS,
    [liveSettings],
  );

  const reviews = useMemo(() => {
    if (!reviewsLoaded) return [];
    if (liveReviews && (liveReviews.length > 0 || hasInitializedDatabase)) {
      return liveReviews;
    }
    return SEED_REVIEWS;
  }, [reviewsLoaded, liveReviews, hasInitializedDatabase]);

  // Sync document title cleanly
  useEffect(() => {
    document.title = `${storeSettings.storeName} — ${storeSettings.tagline}`;
  }, [storeSettings.storeName, storeSettings.tagline]);

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Signed in successfully.', 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in failed.';
      notify(msg, 'error');
    }
  }, [notify]);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      notify('Signed out.', 'info');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-out failed.';
      notify(msg, 'error');
    }
  }, [notify]);

  const addToCart = useCallback(
    (product: Product, variation: ProductVariation, quantity = 1): boolean => {
      const liveStock = getVariationLiveStock(product, variation);
      if (!product.isActive || liveStock <= 0) {
        notify(`${product.name} (${variation.colorName}) is currently out of stock.`, 'error');
        return false;
      }

      let addedOk = true;
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variantId === variation.id,
        );
        if (idx >= 0) {
          const existing = prev[idx];
          const nextQty = existing.quantity + quantity;
          if (nextQty > liveStock) {
            addedOk = false;
            notify(`Only ${liveStock} available in ${variation.colorName}.`, 'error');
            return prev;
          }
          const copy = [...prev];
          copy[idx] = {
            ...existing,
            price: product.price,
            originalPrice: product.originalPrice,
            maxStock: liveStock,
            quantity: nextQty,
          };
          return copy;
        }
        const safeQty = Math.min(quantity, liveStock);
        return [
          ...prev,
          {
            productId: product.id,
            productSlug: product.slug,
            productName: product.name,
            category: product.category,
            variantId: variation.id,
            colorName: variation.colorName,
            colorHex: variation.colorHex,
            sku: variation.sku,
            image: variation.images[0] || '',
            price: product.price,
            originalPrice: product.originalPrice,
            quantity: safeQty,
            maxStock: liveStock,
          },
        ];
      });

      if (addedOk) {
        notify(`Added ${product.name} (${variation.colorName}) to your bag.`, 'success');
      }
      return addedOk;
    },
    [notify],
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((i) => !(i.productId === productId && i.variantId === variantId)),
        );
        return;
      }
      setCart((prev) =>
        prev.map((item) => {
          if (item.productId === productId && item.variantId === variantId) {
            const matchedProduct = products.find((p) => p.id === productId);
            const matchedVar = matchedProduct?.variations.find((v) => v.id === variantId);
            const liveMax =
              matchedProduct && matchedVar
                ? getVariationLiveStock(matchedProduct, matchedVar)
                : item.maxStock;
            if (quantity > liveMax) {
              notify(`Maximum ${liveMax} available for ${item.colorName}.`, 'info');
              return { ...item, quantity: liveMax, maxStock: liveMax };
            }
            return { ...item, quantity, maxStock: liveMax };
          }
          return item;
        }),
      );
    },
    [notify, products],
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );
  const shippingCost = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= storeSettings.freeShippingThreshold ? 0 : storeSettings.shippingFee;
  }, [cartSubtotal, storeSettings.freeShippingThreshold, storeSettings.shippingFee]);

  const cartTotal = cartSubtotal + shippingCost;

  const formatPrice = useCallback(
    (amount: number) => `${storeSettings.currencySymbol} ${amount.toLocaleString('en-US')}`,
    [storeSettings.currencySymbol],
  );

  const value: StoreContextValue = {
    products,
    isCatalogSeeded,
    categories,
    storeSettings,
    reviews,
    loadingCatalog,
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    logout,
    cart,
    cartCount,
    cartSubtotal,
    shippingCost,
    cartTotal,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    quickViewProduct,
    setQuickViewProduct,
    lastConfirmedOrder,
    setLastConfirmedOrder,
    route,
    navigate,
    formatPrice,
    notify,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-lg shadow-lg border text-sm font-medium transition-all ${
              toast.tone === 'error'
                ? 'bg-[#3B1717] text-[#FAF6F0] border-[#7F2F2F]'
                : toast.tone === 'success'
                  ? 'bg-[#14110F] text-[#FAF6F0] border-[#C89B54]'
                  : 'bg-white text-[#14110F] border-[#E6DAC8]'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
