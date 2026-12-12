export type CategoryName = string;

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'Bank Transfer'
  | 'JazzCash / EasyPaisa';

export interface ProductVariation {
  id: string;
  colorName: string;
  colorHex: string;
  sku: string;
  stock: number;
  images: string[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: CategoryName;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  totalStock: number;
  stockByVariant: Record<string, number>;
  variations: ProductVariation[];
  createdAt: unknown;
  updatedAt: unknown;
}

export interface Category {
  id: string;
  name: CategoryName;
  slug: string;
  description: string;
  image: string;
  displayOrder: number;
  isActive: boolean;
}

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  category: CategoryName;
  variantId: string;
  colorName: string;
  colorHex: string;
  sku: string;
  image: string;
  price: number;
  originalPrice: number;
  quantity: number;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  variantId: string;
  colorName: string;
  colorHex: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  cancellationReason?: string;
  hiddenFromAdmin?: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface OrderTracking {
  orderNumber: string;
  orderId: string;
  status: OrderStatus;
  cancellationReason?: string;
  city: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface StoreSettings {
  id: string;
  storeName: string;
  tagline: string;
  announcementText: string;
  currencySymbol: string;
  shippingFee: number;
  freeShippingThreshold: number;
  contactPhone: string;
  contactEmail: string;
  contactCity: string;
  codEnabled: boolean;
  bankTransferEnabled: boolean;
  bankTransferDetails: string;
  mobileWalletEnabled: boolean;
  mobileWalletDetails: string;
  updatedAt: unknown;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  authorCity: string;
  userId: string;
  rating: number;
  comment: string;
  isFeaturedTestimonial: boolean;
  createdAt: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'customer' | 'admin';
  createdAt: unknown;
  updatedAt: unknown;
}

export const PRODUCT_CATEGORIES: CategoryName[] = [
  'Crochet Bags',
  'Mini Crochet Bags',
  'Classic Bags',
  'Trendy Collection',
  'Shoulder Bags',
  'Summer Bags',
];

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];
