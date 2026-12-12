import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_STORE_SETTINGS,
} from '../data/seedData';
import type {
  CartItem,
  Category,
  Order,
  OrderItem,
  OrderStatus,
  OrderTracking,
  PaymentMethod,
  Product,
  ProductVariation,
  Review,
  StoreSettings,
} from '../types';

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 140);
}

export function normalizeProductStock(variations: ProductVariation[]): {
  totalStock: number;
  stockByVariant: Record<string, number>;
  cleanedVariations: ProductVariation[];
} {
  const stockByVariant: Record<string, number> = {};
  let totalStock = 0;
  const cleanedVariations = variations.map((v, idx) => {
    const safeId = sanitizeId(v.id || `var-${idx + 1}`);
    const safeStock = Math.max(0, Math.floor(Number(v.stock) || 0));
    stockByVariant[safeId] = safeStock;
    totalStock += safeStock;
    return {
      ...v,
      id: safeId,
      colorName: v.colorName.trim().slice(0, 60),
      colorHex: v.colorHex.trim() || '#14110F',
      sku: v.sku.trim().slice(0, 40) || `VRS-${idx + 1}`,
      stock: safeStock,
      images: v.images.filter((img) => img.trim().length > 0).slice(0, 8),
    };
  });

  return { totalStock, stockByVariant, cleanedVariations };
}

export function getVariationLiveStock(product: Product, variation: ProductVariation): number {
  if (product.stockByVariant && typeof product.stockByVariant[variation.id] === 'number') {
    return Math.max(0, product.stockByVariant[variation.id]);
  }
  return Math.max(0, variation.stock);
}

// ---------------------------------------------------------------------------
// Auth & Admin Verification
// ---------------------------------------------------------------------------

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function upsertUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const userRef = doc(db, 'users', user.uid);
  try {
    const existing = await getDoc(userRef);
    if (!existing.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: (user.displayName || 'VIRSA Guest').slice(0, 120),
        email: (user.email || '').slice(0, 160),
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName: (user.displayName || existing.data().displayName || 'VIRSA Guest').slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

// ---------------------------------------------------------------------------
// Subscriptions (Public Catalog & Settings)
// ---------------------------------------------------------------------------

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'products'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'products');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    },
  );
}

export function subscribeCategories(
  onData: (categories: Category[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'categories'), orderBy('displayOrder', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    },
  );
}

export function subscribeStoreSettings(
  onData: (settings: StoreSettings | null) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'store_settings', 'general'),
    (snap) => {
      if (snap.exists()) {
        onData({ id: snap.id, ...(snap.data() as Omit<StoreSettings, 'id'>) });
      } else {
        onData(null);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'store_settings/general');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    },
  );
}

export function subscribeReviews(
  onData: (reviews: Review[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'reviews'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Review, 'id'>) }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    },
  );
}

// ---------------------------------------------------------------------------
// Subscriptions (Orders — Admin or Owning User)
// ---------------------------------------------------------------------------

export function subscribeAllOrdersAdmin(
  onData: (orders: Order[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
        .filter((ord) => !ord.hiddenFromAdmin);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    },
  );
}

export function subscribeUserOrders(
  userId: string,
  onData: (orders: Order[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'orders'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    },
  );
}

// ---------------------------------------------------------------------------
// Admin Seeding
// ---------------------------------------------------------------------------

export async function seedInitialCatalogIfEmpty(force = false): Promise<boolean> {
  try {
    if (!force) {
      const [existingProducts, existingSettings] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDoc(doc(db, 'store_settings', 'general')),
      ]);
      if (!existingProducts.empty || existingSettings.exists()) {
        return false;
      }
    }

    // Batch 1: Categories, Products, and Store Settings
    const batch1 = writeBatch(db);

    for (const cat of SEED_CATEGORIES) {
      batch1.set(doc(db, 'categories', cat.id), {
        ...cat,
      });
    }

    for (const prod of SEED_PRODUCTS) {
      const { totalStock, stockByVariant, cleanedVariations } = normalizeProductStock(prod.variations);
      batch1.set(doc(db, 'products', prod.id), {
        ...prod,
        totalStock,
        stockByVariant,
        variations: cleanedVariations,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch1.set(doc(db, 'store_settings', 'general'), {
      ...SEED_STORE_SETTINGS,
      id: 'general',
      updatedAt: serverTimestamp(),
    });

    await batch1.commit();

    // Batch 2: Reviews (must follow committed products so exists() passes in security rules)
    const batch2 = writeBatch(db);
    for (const rev of SEED_REVIEWS) {
      batch2.set(doc(db, 'reviews', rev.id), {
        ...rev,
        createdAt: serverTimestamp(),
      });
    }
    await batch2.commit();

    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// ---------------------------------------------------------------------------
// Customer Checkout Transaction (Atomic Stock Decrement + Order + Tracking)
// ---------------------------------------------------------------------------

export interface CheckoutInput {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  userId: string;
}

export async function placeOrderTransaction(input: CheckoutInput): Promise<Order> {
  if (!input.items.length) {
    throw new Error('Your shopping bag is empty.');
  }

  const orderId = sanitizeId(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `VRS-${new Date().getFullYear().toString().slice(-2)}-${randomCode}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

  try {
    const placedOrder = await runTransaction(db, async (tx) => {
      const settingsSnap = await tx.get(doc(db, 'store_settings', 'general'));
      const settingsData = settingsSnap.exists()
        ? (settingsSnap.data() as StoreSettings)
        : SEED_STORE_SETTINGS;

      const productSnapshots = new Map<string, Product>();
      for (const item of input.items) {
        if (!productSnapshots.has(item.productId)) {
          const pSnap = await tx.get(doc(db, 'products', item.productId));
          if (!pSnap.exists()) {
            throw new Error(
              `"${item.productName}" is not yet initialized in the live store inventory. Please sign in via Admin once to sync the initial catalog.`,
            );
          }
          productSnapshots.set(item.productId, {
            id: pSnap.id,
            ...(pSnap.data() as Omit<Product, 'id'>),
          });
        }
      }

      let authoritativeSubtotal = 0;
      let totalItemCount = 0;
      const verifiedItems: OrderItem[] = [];
      const pendingStockUpdates = new Map<
        string,
        { totalStock: number; stockByVariant: Record<string, number> }
      >();

      for (const cartItem of input.items) {
        const qty = Math.floor(Number(cartItem.quantity));
        if (!Number.isFinite(qty) || qty < 1) {
          throw new Error(`Invalid quantity for "${cartItem.productName}".`);
        }

        const product = productSnapshots.get(cartItem.productId)!;
        if (!product.isActive) {
          throw new Error(`"${product.name}" is currently unavailable.`);
        }

        const variation = product.variations.find((v) => v.id === cartItem.variantId);
        if (!variation) {
          throw new Error(`Selected color variation for "${product.name}" is no longer available.`);
        }

        const currentUpdate = pendingStockUpdates.get(product.id) ?? {
          totalStock: product.totalStock,
          stockByVariant: { ...(product.stockByVariant || {}) },
        };

        const currentVariantStock =
          typeof currentUpdate.stockByVariant[variation.id] === 'number'
            ? currentUpdate.stockByVariant[variation.id]
            : variation.stock;

        if (currentVariantStock < qty || currentUpdate.totalStock < qty) {
          throw new Error(
            `Only ${currentVariantStock} unit(s) left for "${product.name}" in ${variation.colorName}.`,
          );
        }

        currentUpdate.stockByVariant[variation.id] = currentVariantStock - qty;
        currentUpdate.totalStock = currentUpdate.totalStock - qty;
        pendingStockUpdates.set(product.id, currentUpdate);

        authoritativeSubtotal += product.price * qty;
        totalItemCount += qty;

        verifiedItems.push({
          productId: product.id,
          productName: product.name,
          variantId: variation.id,
          colorName: variation.colorName,
          colorHex: variation.colorHex,
          sku: variation.sku,
          image: variation.images[0] || cartItem.image,
          price: product.price,
          quantity: qty,
        });
      }

      const authoritativeShipping =
        authoritativeSubtotal >= settingsData.freeShippingThreshold
          ? 0
          : settingsData.shippingFee;
      const authoritativeTotal = authoritativeSubtotal + authoritativeShipping;

      // Apply stock updates
      for (const [productId, update] of pendingStockUpdates.entries()) {
        tx.update(doc(db, 'products', productId), {
          totalStock: update.totalStock,
          stockByVariant: update.stockByVariant,
          updatedAt: serverTimestamp(),
        });
      }

      const orderDocData = {
        id: orderId,
        orderNumber,
        userId: input.userId,
        customerName: input.customerName.trim().slice(0, 120),
        phone: input.phone.trim().slice(0, 30),
        email: input.email.trim().slice(0, 160),
        address: input.address.trim().slice(0, 400),
        city: input.city.trim().slice(0, 80),
        notes: (input.notes || '').trim().slice(0, 500),
        items: verifiedItems,
        subtotal: authoritativeSubtotal,
        shippingFee: authoritativeShipping,
        totalAmount: authoritativeTotal,
        paymentMethod: input.paymentMethod,
        status: 'Pending' as OrderStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const trackingDocData = {
        orderNumber,
        orderId,
        status: 'Pending' as OrderStatus,
        city: input.city.trim().slice(0, 80),
        itemCount: totalItemCount,
        totalAmount: authoritativeTotal,
        paymentMethod: input.paymentMethod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      tx.set(doc(db, 'orders', orderId), orderDocData);
      tx.set(doc(db, 'order_tracking', orderNumber), trackingDocData);

      return {
        ...orderDocData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Order;
    });

    return placedOrder;
  } catch (error) {
    if (error instanceof Error && !error.message.toLowerCase().includes('permission')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function lookupOrderTracking(orderNumber: string): Promise<OrderTracking | null> {
  const cleanNum = orderNumber.trim().toUpperCase();
  if (!/^VRS-[A-Z0-9-]+$/.test(cleanNum)) {
    return null;
  }
  try {
    const snap = await getDoc(doc(db, 'order_tracking', cleanNum));
    if (!snap.exists()) return null;
    return snap.data() as OrderTracking;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `order_tracking/${cleanNum}`);
  }
}

// ---------------------------------------------------------------------------
// Admin Product CRUD & Free Built-In Image Optimization (No Billing Needed)
// ---------------------------------------------------------------------------

async function compressImageToDataUrl(
  file: File,
  maxDimension: number,
  maxChars: number,
  onProgress?: (pct: number) => void,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP) are supported.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Please choose an image smaller than 15 MB.');
  }

  onProgress?.(20);

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () => reject(new Error('Could not read the selected image file.'));
      imageEl.src = objectUrl;
    });

    onProgress?.(55);

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    const scaleDown = (targetMax: number) => {
      if (width > targetMax || height > targetMax) {
        if (width >= height) {
          height = Math.max(1, Math.round((height * targetMax) / width));
          width = targetMax;
        } else {
          width = Math.max(1, Math.round((width * targetMax) / height));
          height = targetMax;
        }
      }
    };

    scaleDown(maxDimension);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    let dataUrl = '';
    const qualities = [0.82, 0.72, 0.62, 0.5, 0.4];

    for (let attempt = 0; attempt < 2; attempt++) {
      canvas.width = width;
      canvas.height = height;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of qualities) {
        dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= maxChars) {
          onProgress?.(100);
          return dataUrl;
        }
      }
      // Shrink dimensions slightly on second pass if still large
      width = Math.max(240, Math.round(width * 0.72));
      height = Math.max(240, Math.round(height * 0.72));
    }

    if (dataUrl.length > maxChars) {
      throw new Error('Image is still too large after compression. Please use a smaller photo or image URL.');
    }

    onProgress?.(100);
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadProductImage(
  file: File,
  _productId: string,
  _variantId: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  return compressImageToDataUrl(file, 760, 140_000, onProgress);
}

export interface SaveProductInput {
  id?: string;
  name: string;
  description: string;
  category: Product['category'];
  price: number;
  originalPrice: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  variations: ProductVariation[];
  rating?: number;
  reviewCount?: number;
}

export async function saveProductAdmin(input: SaveProductInput, isNew: boolean): Promise<string> {
  const id = sanitizeId(input.id || `prod-${slugify(input.name)}-${Date.now().toString(36)}`);
  const slug = slugify(input.name) || id.toLowerCase();
  const { totalStock, stockByVariant, cleanedVariations } = normalizeProductStock(input.variations);

  if (!cleanedVariations.length) {
    throw new Error('At least one color variation is required.');
  }

  const approxPayloadBytes = new Blob([JSON.stringify(cleanedVariations)]).size;
  if (approxPayloadBytes > 850_000) {
    throw new Error(
      'Too many large uploaded photos on a single product. Please keep uploaded photos under 6 total per product or use image URLs.',
    );
  }

  const price = Math.max(0, Number(input.price) || 0);
  const originalPrice = Math.max(price, Number(input.originalPrice) || price);

  const path = `products/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'products', id), {
        id,
        name: input.name.trim().slice(0, 140),
        slug,
        description: input.description.trim().slice(0, 2500),
        category: input.category,
        price,
        originalPrice,
        rating: input.rating ?? 5.0,
        reviewCount: input.reviewCount ?? 0,
        isFeatured: Boolean(input.isFeatured),
        isBestSeller: Boolean(input.isBestSeller),
        isNewArrival: Boolean(input.isNewArrival),
        isActive: Boolean(input.isActive),
        totalStock,
        stockByVariant,
        variations: cleanedVariations,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', id), {
        name: input.name.trim().slice(0, 140),
        slug,
        description: input.description.trim().slice(0, 2500),
        category: input.category,
        price,
        originalPrice,
        isFeatured: Boolean(input.isFeatured),
        isBestSeller: Boolean(input.isBestSeller),
        isNewArrival: Boolean(input.isNewArrival),
        isActive: Boolean(input.isActive),
        totalStock,
        stockByVariant,
        variations: cleanedVariations,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Admin Category CRUD & Image Upload
// ---------------------------------------------------------------------------

export async function uploadCategoryImage(
  file: File,
  _categoryId: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  return compressImageToDataUrl(file, 480, 95_000, onProgress);
}

export interface SaveCategoryInput {
  id?: string;
  name: string;
  description: string;
  image: string;
  displayOrder: number;
  isActive: boolean;
  previousName?: string;
}

export async function saveCategoryAdmin(
  input: SaveCategoryInput,
  isNew: boolean,
): Promise<string> {
  const cleanName = input.name.trim().slice(0, 80);
  if (cleanName.length < 2) {
    throw new Error('Category name must be at least 2 characters.');
  }
  const slug = slugify(cleanName) || `cat-${Date.now().toString(36)}`;
  const id = sanitizeId(input.id || `cat-${slug}-${Date.now().toString(36)}`);
  const displayOrder = Math.min(100, Math.max(0, Math.floor(Number(input.displayOrder) || 0)));
  const payload = {
    id,
    name: cleanName,
    slug,
    description: input.description.trim().slice(0, 500),
    image: input.image.trim().slice(0, 250000),
    displayOrder,
    isActive: Boolean(input.isActive),
  };

  const path = `categories/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'categories', id), payload);
    } else {
      const batch = writeBatch(db);
      batch.update(doc(db, 'categories', id), payload);

      // If category was renamed, sync existing products referencing the previous name
      if (input.previousName && input.previousName !== cleanName) {
        const matchingProducts = await getDocs(
          query(collection(db, 'products'), where('category', '==', input.previousName)),
        );
        for (const prodDoc of matchingProducts.docs) {
          batch.update(prodDoc.ref, {
            category: cleanName,
            updatedAt: serverTimestamp(),
          });
        }
      }

      await batch.commit();
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Admin Order & Store Settings Updates
// ---------------------------------------------------------------------------

export async function updateOrderStatusAdmin(
  orderId: string,
  orderNumber: string,
  status: OrderStatus,
  options?: {
    notes?: string;
    cancellationReason?: string;
    hiddenFromAdmin?: boolean;
  },
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const updatePayload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    const trackingPayload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };

    if (typeof options?.notes === 'string') {
      updatePayload.notes = options.notes.trim().slice(0, 500);
    }

    if (status === 'Cancelled') {
      const cleanReason = (options?.cancellationReason || '').trim().slice(0, 500);
      updatePayload.cancellationReason = cleanReason;
      trackingPayload.cancellationReason = cleanReason;
      if (options?.hiddenFromAdmin) {
        updatePayload.hiddenFromAdmin = true;
      }
    } else {
      updatePayload.cancellationReason = '';
      trackingPayload.cancellationReason = '';
    }

    batch.update(doc(db, 'orders', orderId), updatePayload);
    batch.update(doc(db, 'order_tracking', orderNumber), trackingPayload);

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function hideOrderFromAdmin(orderId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      hiddenFromAdmin: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function saveStoreSettingsAdmin(
  settings: Omit<StoreSettings, 'id' | 'updatedAt'>,
): Promise<void> {
  try {
    await setDoc(doc(db, 'store_settings', 'general'), {
      id: 'general',
      storeName: settings.storeName.trim().slice(0, 80),
      tagline: settings.tagline.trim().slice(0, 120),
      announcementText: settings.announcementText.trim().slice(0, 200),
      currencySymbol: settings.currencySymbol.trim().slice(0, 10) || 'Rs.',
      shippingFee: Math.max(0, Number(settings.shippingFee) || 0),
      freeShippingThreshold: Math.max(0, Number(settings.freeShippingThreshold) || 0),
      contactPhone: settings.contactPhone.trim().slice(0, 40),
      contactEmail: settings.contactEmail.trim().slice(0, 120),
      contactCity: settings.contactCity.trim().slice(0, 100),
      codEnabled: Boolean(settings.codEnabled),
      bankTransferEnabled: Boolean(settings.bankTransferEnabled),
      bankTransferDetails: settings.bankTransferDetails.trim().slice(0, 600),
      mobileWalletEnabled: Boolean(settings.mobileWalletEnabled),
      mobileWalletDetails: settings.mobileWalletDetails.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'store_settings/general');
  }
}

// ---------------------------------------------------------------------------
// Reviews & Newsletter
// ---------------------------------------------------------------------------

export async function submitProductReview(input: {
  productId: string;
  authorName: string;
  authorCity: string;
  rating: number;
  comment: string;
  userId: string;
}): Promise<void> {
  const reviewId = sanitizeId(`rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      id: reviewId,
      productId: input.productId,
      authorName: input.authorName.trim().slice(0, 80),
      authorCity: input.authorCity.trim().slice(0, 80),
      userId: input.userId,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      comment: input.comment.trim().slice(0, 1000),
      isFeaturedTestimonial: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
  }
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  const subId = sanitizeId(`sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  try {
    await setDoc(doc(db, 'newsletter_subscribers', subId), {
      id: subId,
      email: cleanEmail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `newsletter_subscribers/${subId}`);
  }
}
