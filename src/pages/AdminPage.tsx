import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  DollarSign,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { STUDIO_GALLERY_IMAGES } from '../data/seedData';
import {
  deleteCategoryAdmin,
  deleteProductAdmin,
  getVariationLiveStock,
  hideOrderFromAdmin,
  saveCategoryAdmin,
  saveProductAdmin,
  saveStoreSettingsAdmin,
  seedInitialCatalogIfEmpty,
  subscribeAllOrdersAdmin,
  updateOrderStatusAdmin,
  uploadCategoryImage,
  uploadProductImage,
} from '../services/firestoreService';
import {
  ORDER_STATUSES,
  type Category,
  type CategoryName,
  type Order,
  type OrderStatus,
  type Product,
  type ProductVariation,
} from '../types';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'settings';

function createEmptyVariation(index: number): ProductVariation {
  return {
    id: `var-${Date.now().toString(36)}-${index}`,
    colorName: 'Ivory Cream',
    colorHex: '#EFE6D8',
    sku: `VRS-${Math.floor(100 + Math.random() * 900)}`,
    stock: 10,
    images: [STUDIO_GALLERY_IMAGES.daisyIvory],
  };
}

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    logout,
    products,
    categories,
    isCatalogSeeded,
    storeSettings,
    formatPrice,
    notify,
  } = useStore();

  const availableCategoryNames = useMemo(
    () => categories.map((c) => c.name),
    [categories],
  );

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);

  // Filters
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');

  // Modals
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Confirmation & Cancel Reason Modals
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'product' | 'category';
    item: Product | Category;
  } | null>(null);
  const [deletingItem, setDeletingItem] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [cancelReasonText, setCancelReasonText] = useState('');
  const [hideAfterCancel, setHideAfterCancel] = useState(false);
  const [submittingCancel, setSubmittingCancel] = useState(false);
  const [hideOrderConfirm, setHideOrderConfirm] = useState<Order | null>(null);
  const [hidingOrder, setHidingOrder] = useState(false);

  // Category Form State
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cImage, setCImage] = useState(STUDIO_GALLERY_IMAGES.daisyIvory);
  const [cOrder, setCOrder] = useState('1');
  const [cActive, setCActive] = useState(true);
  const [savingCategory, setSavingCategory] = useState(false);
  const [uploadingCatImage, setUploadingCatImage] = useState(false);

  // Product Form State
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCategory, setPCategory] = useState<CategoryName>(categories[0]?.name || '');
  const [pPrice, setPPrice] = useState('2990');
  const [pOrigPrice, setPOrigPrice] = useState('3790');
  const [pFeatured, setPFeatured] = useState(true);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [pNewArrival, setPNewArrival] = useState(true);
  const [pActive, setPActive] = useState(true);
  const [pVariations, setPVariations] = useState<ProductVariation[]>([]);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingVarIdx, setUploadingVarIdx] = useState<number | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [newImageUrls, setNewImageUrls] = useState<Record<number, string>>({});

  // Store Settings Form State
  const [sName, setSName] = useState(storeSettings.storeName);
  const [sTagline, setSTagline] = useState(storeSettings.tagline);
  const [sAnnouncement, setSAnnouncement] = useState(storeSettings.announcementText);
  const [sCurrency, setSCurrency] = useState(storeSettings.currencySymbol);
  const [sShippingFee, setSShippingFee] = useState(String(storeSettings.shippingFee));
  const [sFreeThreshold, setSFreeThreshold] = useState(
    String(storeSettings.freeShippingThreshold),
  );
  const [sPhone, setSPhone] = useState(storeSettings.contactPhone);
  const [sEmail, setSEmail] = useState(storeSettings.contactEmail);
  const [sCity, setSCity] = useState(storeSettings.contactCity);
  const [sCod, setSCod] = useState(storeSettings.codEnabled);
  const [sBank, setSBank] = useState(storeSettings.bankTransferEnabled);
  const [sBankDetails, setSBankDetails] = useState(storeSettings.bankTransferDetails);
  const [sWallet, setSWallet] = useState(storeSettings.mobileWalletEnabled);
  const [sWalletDetails, setSWalletDetails] = useState(storeSettings.mobileWalletDetails);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSName(storeSettings.storeName);
    setSTagline(storeSettings.tagline);
    setSAnnouncement(storeSettings.announcementText);
    setSCurrency(storeSettings.currencySymbol);
    setSShippingFee(String(storeSettings.shippingFee));
    setSFreeThreshold(String(storeSettings.freeShippingThreshold));
    setSPhone(storeSettings.contactPhone);
    setSEmail(storeSettings.contactEmail);
    setSCity(storeSettings.contactCity);
    setSCod(storeSettings.codEnabled);
    setSBank(storeSettings.bankTransferEnabled);
    setSBankDetails(storeSettings.bankTransferDetails);
    setSWallet(storeSettings.mobileWalletEnabled);
    setSWalletDetails(storeSettings.mobileWalletDetails);
  }, [storeSettings]);

  // Subscribe to all orders ONLY when authenticated as verified Admin
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setOrders([]);
      setOrdersLoaded(false);
      return;
    }
    const unsub = subscribeAllOrdersAdmin(
      (list) => {
        setOrders(list);
        setOrdersLoaded(true);
      },
      (err) => {
        notify(err.message, 'error');
      },
    );
    return () => unsub();
  }, [authReady, isAdmin, notify]);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const completedCount = orders.filter((o) => o.status === 'Delivered').length;
    return {
      totalOrders: orders.length,
      totalProducts: products.length,
      totalRevenue,
      pendingCount,
      completedCount,
    };
  }, [orders, products]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== 'All' && p.category !== productCategoryFilter) return false;
      if (q && !`${p.name} ${p.category} ${p.slug}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, productSearch, productCategoryFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (
        q &&
        !`${o.orderNumber} ${o.customerName} ${o.phone} ${o.city}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const openNewProductModal = () => {
    setIsCreatingProduct(true);
    setEditingProduct(null);
    setPName('');
    setPDesc('');
    setPCategory(categories[0]?.name || '');
    setPPrice('2990');
    setPOrigPrice('3790');
    setPFeatured(true);
    setPBestSeller(false);
    setPNewArrival(true);
    setPActive(true);
    setPVariations([createEmptyVariation(1)]);
    setNewImageUrls({});
  };

  const openNewCategoryModal = () => {
    setIsCreatingCategory(true);
    setEditingCategory(null);
    setCName('');
    setCDesc('');
    setCImage(STUDIO_GALLERY_IMAGES.daisyIvory);
    setCOrder(String(categories.length + 1));
    setCActive(true);
  };

  const openEditCategoryModal = (cat: Category) => {
    setIsCreatingCategory(false);
    setEditingCategory(cat);
    setCName(cat.name);
    setCDesc(cat.description);
    setCImage(cat.image || STUDIO_GALLERY_IMAGES.daisyIvory);
    setCOrder(String(cat.displayOrder));
    setCActive(cat.isActive);
  };

  const closeCategoryModal = () => {
    setIsCreatingCategory(false);
    setEditingCategory(null);
  };

  const handleUploadCategoryImg = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingCatImage(true);
    try {
      const url = await uploadCategoryImage(
        files[0],
        editingCategory?.id || `draft-${Date.now()}`,
      );
      setCImage(url);
      notify('Category image added & optimized. Save category to publish.', 'success');
    } catch (error) {
      notify(
        error instanceof Error
          ? `Upload notice: ${error.message}. You can paste a URL or pick a studio asset.`
          : 'Upload failed.',
        'error',
      );
    } finally {
      setUploadingCatImage(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cName.trim().length < 2) {
      notify('Category name must be at least 2 characters.', 'error');
      return;
    }
    setSavingCategory(true);
    try {
      await saveCategoryAdmin(
        {
          id: editingCategory?.id,
          name: cName,
          description: cDesc,
          image: cImage,
          displayOrder: Number(cOrder),
          isActive: cActive,
          previousName: editingCategory?.name,
        },
        isCreatingCategory,
      );
      notify(
        isCreatingCategory ? 'New category added.' : 'Category updated across store.',
        'success',
      );
      closeCategoryModal();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to save category.', 'error');
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = (cat: Category) => {
    setDeleteConfirm({ type: 'category', item: cat });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    setDeletingItem(true);
    try {
      if (deleteConfirm.type === 'category') {
        const cat = deleteConfirm.item as Category;
        await deleteCategoryAdmin(cat.id);
        if (productCategoryFilter === cat.name) {
          setProductCategoryFilter('All');
        }
        if (pCategory === cat.name) {
          setPCategory('');
        }
        notify(`Deleted category "${cat.name}".`, 'info');
      } else {
        const prod = deleteConfirm.item as Product;
        await deleteProductAdmin(prod.id);
        notify(`Deleted "${prod.name}".`, 'info');
      }
      setDeleteConfirm(null);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Delete failed.', 'error');
    } finally {
      setDeletingItem(false);
    }
  };

  const openEditProductModal = (prod: Product) => {
    setIsCreatingProduct(false);
    setEditingProduct(prod);
    setPName(prod.name);
    setPDesc(prod.description);
    const categoryExists = categories.some((c) => c.name === prod.category);
    setPCategory(categoryExists ? prod.category : '');
    setPPrice(String(prod.price));
    setPOrigPrice(String(prod.originalPrice));
    setPFeatured(prod.isFeatured);
    setPBestSeller(prod.isBestSeller);
    setPNewArrival(prod.isNewArrival);
    setPActive(prod.isActive);
    setPVariations(
      prod.variations.map((v) => ({
        ...v,
        stock: getVariationLiveStock(prod, v),
        images: [...v.images],
      })),
    );
    setNewImageUrls({});
  };

  const closeProductModal = () => {
    setEditingProduct(null);
    setIsCreatingProduct(false);
  };

  const handleUploadVariationImage = async (varIdx: number, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const variation = pVariations[varIdx];
    const targetProdId = editingProduct?.id || `draft-${Date.now()}`;
    setUploadingVarIdx(varIdx);
    setUploadProgress(0);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file, targetProdId, variation.id, (pct) => {
          setUploadProgress(pct);
        });
        uploadedUrls.push(url);
      }
      setPVariations((prev) =>
        prev.map((v, i) =>
          i === varIdx ? { ...v, images: [...v.images, ...uploadedUrls] } : v,
        ),
      );
      notify(`Added & optimized ${uploadedUrls.length} image(s). Save product to publish.`, 'success');
    } catch (error) {
      notify(
        error instanceof Error
          ? `Image upload notice: ${error.message}. You can also paste an image URL or pick a studio photo.`
          : 'Image upload failed.',
        'error',
      );
    } finally {
      setUploadingVarIdx(null);
      setUploadProgress(0);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pName.trim().length < 2) {
      notify('Product name must be at least 2 characters.', 'error');
      return;
    }
    if (!pCategory || !availableCategoryNames.includes(pCategory)) {
      notify('Please select an existing category (or create one in the Categories tab).', 'error');
      return;
    }
    if (pDesc.trim().length < 10) {
      notify('Description must be at least 10 characters.', 'error');
      return;
    }
    if (pVariations.length === 0) {
      notify('Add at least one color variation.', 'error');
      return;
    }
    for (const v of pVariations) {
      if (!v.colorName.trim() || v.images.length === 0) {
        notify('Every color variation needs a color name and at least 1 image.', 'error');
        return;
      }
    }

    setSavingProduct(true);
    try {
      await saveProductAdmin(
        {
          id: editingProduct?.id,
          name: pName,
          description: pDesc,
          category: pCategory,
          price: Number(pPrice),
          originalPrice: Number(pOrigPrice),
          isFeatured: pFeatured,
          isBestSeller: pBestSeller,
          isNewArrival: pNewArrival,
          isActive: pActive,
          variations: pVariations,
          rating: editingProduct?.rating,
          reviewCount: editingProduct?.reviewCount,
        },
        isCreatingProduct,
      );
      notify(
        isCreatingProduct ? 'New handbag published to store.' : 'Product changes saved.',
        'success',
      );
      closeProductModal();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to save product.', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = (prod: Product) => {
    setDeleteConfirm({ type: 'product', item: prod });
  };

  const handleOrderStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    if (nextStatus === 'Cancelled') {
      setCancellingOrder(order);
      setCancelReasonText(order.cancellationReason || '');
      setHideAfterCancel(false);
      return;
    }

    try {
      await updateOrderStatusAdmin(order.id, order.orderNumber, nextStatus);
      if (selectedOrder?.id === order.id) {
        setSelectedOrder({ ...selectedOrder, status: nextStatus, cancellationReason: '' });
      }
      notify(`Order ${order.orderNumber} updated to ${nextStatus}.`, 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Status update failed.', 'error');
    }
  };

  const handleConfirmCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancellingOrder) return;
    setSubmittingCancel(true);
    const trimmedReason = cancelReasonText.trim();
    try {
      await updateOrderStatusAdmin(cancellingOrder.id, cancellingOrder.orderNumber, 'Cancelled', {
        cancellationReason: trimmedReason,
        hiddenFromAdmin: hideAfterCancel,
      });
      if (selectedOrder?.id === cancellingOrder.id) {
        if (hideAfterCancel) {
          setSelectedOrder(null);
        } else {
          setSelectedOrder({
            ...selectedOrder,
            status: 'Cancelled',
            cancellationReason: trimmedReason,
          });
        }
      }
      notify(
        hideAfterCancel
          ? `Order ${cancellingOrder.orderNumber} cancelled and hidden from Admin.`
          : `Order ${cancellingOrder.orderNumber} marked as Cancelled.`,
        'info',
      );
      setCancellingOrder(null);
      setCancelReasonText('');
      setHideAfterCancel(false);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to cancel order.', 'error');
    } finally {
      setSubmittingCancel(false);
    }
  };

  const handleConfirmHideOrder = async () => {
    if (!hideOrderConfirm) return;
    setHidingOrder(true);
    try {
      await hideOrderFromAdmin(hideOrderConfirm.id);
      if (selectedOrder?.id === hideOrderConfirm.id) {
        setSelectedOrder(null);
      }
      notify(
        `Order ${hideOrderConfirm.orderNumber} removed from Admin view.`,
        'info',
      );
      setHideOrderConfirm(null);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to hide order.', 'error');
    } finally {
      setHidingOrder(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveStoreSettingsAdmin({
        storeName: sName,
        tagline: sTagline,
        announcementText: sAnnouncement,
        currencySymbol: sCurrency,
        shippingFee: Number(sShippingFee),
        freeShippingThreshold: Number(sFreeThreshold),
        contactPhone: sPhone,
        contactEmail: sEmail,
        contactCity: sCity,
        codEnabled: sCod,
        bankTransferEnabled: sBank,
        bankTransferDetails: sBankDetails,
        mobileWalletEnabled: sWallet,
        mobileWalletDetails: sWalletDetails,
      });
      notify('Store settings updated live.', 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Failed to save settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleManualSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialCatalogIfEmpty(true);
      notify('Sample VIRSA catalog synced to Firestore.', 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Catalog sync failed.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  // Loading auth
  if (!authReady) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center text-sm text-[#6E5D4F]">
        Verifying administrator session...
      </div>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-8 text-center shadow-sm space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#F3ECE1] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#9C6B29]" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#9C6B29] font-semibold mb-1">
              VIRSA Atelier
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#14110F]">
              Administrator Sign In
            </h1>
            <p className="mt-2 text-sm text-[#6E5D4F]">
              Sign in with your authorized Google account to manage handbags, stock variations, orders, and shipping rules.
            </p>
          </div>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full py-3 px-5 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  // Signed in, but NOT an admin
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-8 text-center shadow-sm space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#FDF2F2] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#991B1B]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#14110F]">
              Access Restricted
            </h1>
            <p className="mt-2 text-sm text-[#6E5D4F]">
              Signed in as <strong>{user.email}</strong>. This account does not have VIRSA store administrator permissions.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full py-2.5 px-5 rounded-xl border border-[#14110F] text-[#14110F] text-sm font-semibold hover:bg-[#F3ECE1] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E6DAC8]">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold mb-1">
            Atelier Management · {user.email}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#14110F]">
            VIRSA Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isCatalogSeeded && (
            <button
              type="button"
              onClick={handleManualSeed}
              disabled={seeding}
              className="px-4 py-2 rounded-lg bg-[#C89B54] text-[#14110F] text-xs font-semibold hover:bg-[#B88642] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{seeding ? 'Syncing...' : 'Initialize Live Catalog'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openNewProductModal}
            className="px-4 py-2 rounded-lg bg-[#14110F] text-[#FAF6F0] text-xs font-semibold hover:bg-[#3D2B1F] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#C89B54]" />
            <span>Add Product</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="px-3.5 py-2 rounded-lg border border-[#DFD2C0] bg-white text-[#4A3B30] text-xs font-medium hover:bg-[#F3ECE1] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="inline-flex flex-wrap p-1 bg-[#EFE6D8] rounded-xl gap-1">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'products', label: `Products (${products.length})` },
            { id: 'categories', label: `Categories (${categories.length})` },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'settings', label: 'Store Settings' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#14110F] shadow-xs'
                : 'text-[#5C4B3E] hover:text-[#14110F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl border border-[#E6DAC8] p-5">
              <div className="flex items-center justify-between text-xs text-[#7D6B5D] mb-2">
                <span>Total Revenue</span>
                <DollarSign className="w-4 h-4 text-[#B88642]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#14110F] tabular-nums">
                {formatPrice(metrics.totalRevenue)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E6DAC8] p-5">
              <div className="flex items-center justify-between text-xs text-[#7D6B5D] mb-2">
                <span>Total Orders</span>
                <ShoppingBag className="w-4 h-4 text-[#B88642]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#14110F] tabular-nums">
                {metrics.totalOrders}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E6DAC8] p-5">
              <div className="flex items-center justify-between text-xs text-[#7D6B5D] mb-2">
                <span>Pending Orders</span>
                <Package className="w-4 h-4 text-[#B88642]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#9C6B29] tabular-nums">
                {metrics.pendingCount}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E6DAC8] p-5">
              <div className="flex items-center justify-between text-xs text-[#7D6B5D] mb-2">
                <span>Delivered</span>
                <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#2D6A4F] tabular-nums">
                {metrics.completedCount}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E6DAC8] p-5">
              <div className="flex items-center justify-between text-xs text-[#7D6B5D] mb-2">
                <span>Catalog Items</span>
                <Settings className="w-4 h-4 text-[#B88642]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#14110F] tabular-nums">
                {metrics.totalProducts}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F1E8DC] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#14110F]">
                Recent Orders
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="text-xs font-medium text-[#9C6B29] hover:text-[#14110F] cursor-pointer"
              >
                Manage All Orders
              </button>
            </div>

            {!ordersLoaded ? (
              <p className="p-6 text-sm text-[#7D6B5D]">Loading live orders...</p>
            ) : orders.length === 0 ? (
              <p className="p-6 text-sm text-[#7D6B5D]">
                No customer orders recorded yet. Once a customer places an order at checkout, it will appear here in real time.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF6F0] text-xs uppercase text-[#6E5D4F] border-b border-[#E6DAC8]">
                    <tr>
                      <th className="px-5 py-3">Order #</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">City</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E8DC]">
                    {orders.slice(0, 6).map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#FAF6F0]/60">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#14110F]">
                          {ord.orderNumber}
                        </td>
                        <td className="px-5 py-3.5">{ord.customerName}</td>
                        <td className="px-5 py-3.5 text-[#5C4B3E]">{ord.city}</td>
                        <td className="px-5 py-3.5 font-semibold tabular-nums">
                          {formatPrice(ord.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleOrderStatusChange(ord, e.target.value as OrderStatus)
                            }
                            className="px-2.5 py-1 text-xs rounded-lg border border-[#DFD2C0] bg-white cursor-pointer"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="text-xs font-medium text-[#9C6B29] hover:text-[#14110F] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </button>
                            {ord.status === 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => setHideOrderConfirm(ord)}
                                className="text-xs font-medium text-[#991B1B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                title="Hide cancelled order from Admin"
                              >
                                <EyeOff className="w-3.5 h-3.5" />
                                Hide
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#7D6B5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
              />
            </div>

            <select
              value={productCategoryFilter}
              onChange={(e) => setProductCategoryFilter(e.target.value)}
              className="px-3.5 py-2 text-sm bg-white border border-[#DFD2C0] rounded-lg cursor-pointer"
            >
              <option value="All">All Categories</option>
              {availableCategoryNames.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF6F0] text-xs uppercase text-[#6E5D4F] border-b border-[#E6DAC8]">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3">Visibility</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1E8DC]">
                  {filteredProducts.map((prod) => {
                    const liveTotal = prod.variations.reduce(
                      (sum, v) => sum + getVariationLiveStock(prod, v),
                      0,
                    );
                    return (
                      <tr key={prod.id} className="hover:bg-[#FAF6F0]/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.variations[0]?.images[0] || ''}
                              alt={prod.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-lg object-cover bg-[#F5EFE6] shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-[#14110F]">{prod.name}</p>
                              <p className="text-xs text-[#7D6B5D]">
                                {prod.variations.length} color(s)
                                {prod.isFeatured ? ' · Featured' : ''}
                                {prod.isBestSeller ? ' · Best Seller' : ''}
                                {prod.isNewArrival ? ' · New' : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-[#5C4B3E]">{prod.category}</td>
                        <td className="px-5 py-3.5 tabular-nums">
                          <span className="font-semibold text-[#14110F]">
                            {formatPrice(prod.price)}
                          </span>
                          {prod.originalPrice > prod.price && (
                            <span className="block text-xs text-[#9C8D7E] line-through">
                              {formatPrice(prod.originalPrice)}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 tabular-nums font-medium">{liveTotal}</td>
                        <td className="px-5 py-3.5 text-xs">
                          <span
                            className={`font-semibold ${
                              prod.isActive ? 'text-[#2D6A4F]' : 'text-[#991B1B]'
                            }`}
                          >
                            {prod.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(prod)}
                              className="p-2 rounded-lg border border-[#E6DAC8] text-[#14110F] hover:bg-[#F3ECE1] cursor-pointer"
                              aria-label={`Edit ${prod.name}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod)}
                              className="p-2 rounded-lg border border-[#E6DAC8] text-[#991B1B] hover:bg-[#FDF2F2] cursor-pointer"
                              aria-label={`Delete ${prod.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2B: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-[#E6DAC8] p-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#14110F]">
                Custom Storefront Categories
              </h2>
              <p className="text-xs text-[#6E5D4F] mt-0.5">
                Add, rename, reorder, hide, or delete categories. Renaming a category automatically updates matching products.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewCategoryModal}
              className="px-4 py-2.5 rounded-lg bg-[#14110F] text-[#FAF6F0] text-xs font-semibold hover:bg-[#3D2B1F] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5 text-[#C89B54]" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-hidden">
            {categories.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#7D6B5D]">
                No categories configured yet. Click &ldquo;Add Category&rdquo; to create your first category.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF6F0] text-xs uppercase text-[#6E5D4F] border-b border-[#E6DAC8]">
                    <tr>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3">Description</th>
                      <th className="px-5 py-3">Order</th>
                      <th className="px-5 py-3">Products</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E8DC]">
                    {categories.map((cat) => {
                      const prodCount = products.filter((p) => p.category === cat.name).length;
                      return (
                        <tr key={cat.id} className="hover:bg-[#FAF6F0]/60">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              {cat.image ? (
                                <img
                                  src={cat.image}
                                  alt={cat.name}
                                  referrerPolicy="no-referrer"
                                  className="w-11 h-11 rounded-full object-cover bg-[#F5EFE6] border border-[#E6DAC8] shrink-0"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-full bg-[#F3ECE1] flex items-center justify-center shrink-0">
                                  <Tag className="w-4 h-4 text-[#B88642]" />
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-[#14110F]">{cat.name}</p>
                                <p className="text-xs text-[#7D6B5D] font-mono">/{cat.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[#5C4B3E] max-w-xs truncate">
                            {cat.description || '—'}
                          </td>
                          <td className="px-5 py-3.5 tabular-nums font-medium">
                            {cat.displayOrder}
                          </td>
                          <td className="px-5 py-3.5 tabular-nums">{prodCount}</td>
                          <td className="px-5 py-3.5 text-xs">
                            <span
                              className={`font-semibold ${
                                cat.isActive ? 'text-[#2D6A4F]' : 'text-[#991B1B]'
                              }`}
                            >
                              {cat.isActive ? 'Visible' : 'Hidden'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditCategoryModal(cat)}
                                className="p-2 rounded-lg border border-[#E6DAC8] text-[#14110F] hover:bg-[#F3ECE1] cursor-pointer"
                                aria-label={`Edit ${cat.name}`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                className="p-2 rounded-lg border border-[#E6DAC8] text-[#991B1B] hover:bg-[#FDF2F2] cursor-pointer"
                                aria-label={`Delete ${cat.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#7D6B5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order #, name, phone, city..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
              />
            </div>

            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-3.5 py-2 text-sm bg-white border border-[#DFD2C0] rounded-lg cursor-pointer"
            >
              <option value="All">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-hidden">
            {filteredOrders.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#7D6B5D]">
                No matching orders found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF6F0] text-xs uppercase text-[#6E5D4F] border-b border-[#E6DAC8]">
                    <tr>
                      <th className="px-5 py-3">Order #</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Delivery</th>
                      <th className="px-5 py-3">Payment</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E8DC]">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#FAF6F0]/60">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold">
                          {ord.orderNumber}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#14110F]">{ord.customerName}</p>
                          <p className="text-xs text-[#7D6B5D]">{ord.phone}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#5C4B3E]">
                          {ord.city}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#5C4B3E]">
                          {ord.paymentMethod}
                        </td>
                        <td className="px-5 py-3.5 font-semibold tabular-nums">
                          {formatPrice(ord.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleOrderStatusChange(ord, e.target.value as OrderStatus)
                            }
                            className="px-2.5 py-1 text-xs rounded-lg border border-[#DFD2C0] bg-white cursor-pointer"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          {ord.status === 'Cancelled' && ord.cancellationReason && (
                            <p className="mt-1 text-[11px] text-[#991B1B] max-w-[200px] truncate" title={ord.cancellationReason}>
                              Reason: {ord.cancellationReason}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="px-3 py-1.5 rounded-lg border border-[#E6DAC8] text-xs font-medium hover:bg-[#F3ECE1] cursor-pointer"
                            >
                              View Order
                            </button>
                            {ord.status === 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => setHideOrderConfirm(ord)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#F5C2C2] text-xs font-medium text-[#991B1B] hover:bg-[#FDF2F2] inline-flex items-center gap-1 cursor-pointer"
                                title="Hide cancelled order from Admin page"
                              >
                                <EyeOff className="w-3.5 h-3.5" />
                                Hide
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: STORE SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-2xl border border-[#E6DAC8] p-6 sm:p-8 space-y-6 max-w-3xl"
        >
          <div className="flex items-center justify-between border-b border-[#F1E8DC] pb-4">
            <h2 className="font-display text-xl font-semibold text-[#14110F]">
              Store & Shipping Configuration
            </h2>
            <button
              type="button"
              onClick={handleManualSeed}
              disabled={seeding}
              className="px-3.5 py-1.5 rounded-lg border border-[#DFD2C0] text-xs font-medium text-[#4A3B30] hover:bg-[#F3ECE1] cursor-pointer"
            >
              {seeding ? 'Syncing...' : 'Sync Default Sample Catalog'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Brand Name
              </label>
              <input
                type="text"
                required
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Tagline
              </label>
              <input
                type="text"
                required
                value={sTagline}
                onChange={(e) => setSTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
              Top Announcement Banner Text
            </label>
            <input
              type="text"
              value={sAnnouncement}
              onChange={(e) => setSAnnouncement(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                value={sCurrency}
                onChange={(e) => setSCurrency(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Standard Shipping Fee
              </label>
              <input
                type="number"
                min={0}
                required
                value={sShippingFee}
                onChange={(e) => setSShippingFee(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Free Shipping Threshold
              </label>
              <input
                type="number"
                min={0}
                required
                value={sFreeThreshold}
                onChange={(e) => setSFreeThreshold(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={sPhone}
                onChange={(e) => setSPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={sEmail}
                onChange={(e) => setSEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Studio Location
              </label>
              <input
                type="text"
                value={sCity}
                onChange={(e) => setSCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-[#F1E8DC] pt-5">
            <h3 className="font-display text-base font-semibold text-[#14110F]">
              Checkout Payment Options
            </h3>

            <label className="flex items-center gap-2 text-sm text-[#14110F] cursor-pointer">
              <input
                type="checkbox"
                checked={sCod}
                onChange={(e) => setSCod(e.target.checked)}
                className="accent-[#14110F]"
              />
              Enable Cash on Delivery (COD)
            </label>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[#14110F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sBank}
                  onChange={(e) => setSBank(e.target.checked)}
                  className="accent-[#14110F]"
                />
                Enable Bank Transfer
              </label>
              <textarea
                rows={2}
                value={sBankDetails}
                onChange={(e) => setSBankDetails(e.target.value)}
                placeholder="Bank IBAN and instructions..."
                className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[#14110F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sWallet}
                  onChange={(e) => setSWallet(e.target.checked)}
                  className="accent-[#14110F]"
                />
                Enable JazzCash / EasyPaisa
              </label>
              <textarea
                rows={2}
                value={sWalletDetails}
                onChange={(e) => setSWalletDetails(e.target.value)}
                placeholder="Mobile wallet account details..."
                className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-3 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] disabled:opacity-60 cursor-pointer"
          >
            {savingSettings ? 'Saving Settings...' : 'Save Store Settings'}
          </button>
        </form>
      )}

      {/* PRODUCT EDITOR MODAL */}
      {(isCreatingProduct || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={closeProductModal}
            className="fixed inset-0 bg-[#14110F]/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF6F0] rounded-2xl border border-[#E6DAC8] shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6DAC8] mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#14110F]">
                {isCreatingProduct ? 'Add New Crochet Bag' : `Edit: ${editingProduct?.name}`}
              </h2>
              <button
                type="button"
                onClick={closeProductModal}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#EFE6D8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g., Pearl Daisy Crochet Tote"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as CategoryName)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg"
                  >
                    <option value="" disabled>
                      {availableCategoryNames.length === 0
                        ? 'No categories found — create one first'
                        : 'Select a category...'}
                    </option>
                    {availableCategoryNames.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {editingProduct && !availableCategoryNames.includes(editingProduct.category) && (
                    <p className="mt-1 text-[11px] text-[#9C6B29]">
                      Previous category was deleted. Please choose an active category.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Crochet stitch details, cotton cord weight, dimensions, hardware..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                    Sale Price ({storeSettings.currencySymbol}) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                    Regular Price *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={pOrigPrice}
                    onChange={(e) => setPOrigPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-medium text-[#14110F]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="accent-[#14110F]"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pBestSeller}
                    onChange={(e) => setPBestSeller(e.target.checked)}
                    className="accent-[#14110F]"
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pNewArrival}
                    onChange={(e) => setPNewArrival(e.target.checked)}
                    className="accent-[#14110F]"
                  />
                  New Arrival
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pActive}
                    onChange={(e) => setPActive(e.target.checked)}
                    className="accent-[#14110F]"
                  />
                  Available for Purchase
                </label>
              </div>

              {/* Color Variations Builder */}
              <div className="space-y-4 border-t border-[#E6DAC8] pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#14110F]">
                      Color Variations, Stock & Images
                    </h3>
                    <p className="text-xs text-[#6E5D4F]">
                      Each color variation manages its own SKU, stock count, and gallery images.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPVariations((prev) => [
                        ...prev,
                        createEmptyVariation(prev.length + 1),
                      ])
                    }
                    className="px-3.5 py-2 rounded-lg bg-[#14110F] text-[#FAF6F0] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Color
                  </button>
                </div>

                <div className="space-y-4">
                  {pVariations.map((variation, idx) => (
                    <div
                      key={variation.id}
                      className="bg-white rounded-xl border border-[#E6DAC8] p-4 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#9C6B29]">
                          Variation {idx + 1}
                        </span>
                        {pVariations.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPVariations((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-xs text-[#991B1B] hover:underline cursor-pointer"
                          >
                            Remove Color
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs text-[#5C4B3E] mb-1">
                            Color Name
                          </label>
                          <input
                            type="text"
                            required
                            value={variation.colorName}
                            onChange={(e) =>
                              setPVariations((prev) =>
                                prev.map((v, i) =>
                                  i === idx ? { ...v, colorName: e.target.value } : v,
                                ),
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#5C4B3E] mb-1">
                            Color Swatch
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={variation.colorHex}
                              onChange={(e) =>
                                setPVariations((prev) =>
                                  prev.map((v, i) =>
                                    i === idx ? { ...v, colorHex: e.target.value } : v,
                                  ),
                                )
                              }
                              className="w-9 h-8 rounded border border-[#DFD2C0] cursor-pointer"
                            />
                            <input
                              type="text"
                              value={variation.colorHex}
                              onChange={(e) =>
                                setPVariations((prev) =>
                                  prev.map((v, i) =>
                                    i === idx ? { ...v, colorHex: e.target.value } : v,
                                  ),
                                )
                              }
                              className="flex-1 px-2.5 py-2 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg font-mono"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs text-[#5C4B3E] mb-1">
                            SKU
                          </label>
                          <input
                            type="text"
                            required
                            value={variation.sku}
                            onChange={(e) =>
                              setPVariations((prev) =>
                                prev.map((v, i) =>
                                  i === idx ? { ...v, sku: e.target.value } : v,
                                ),
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#5C4B3E] mb-1">
                            Stock Quantity
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={variation.stock}
                            onChange={(e) =>
                              setPVariations((prev) =>
                                prev.map((v, i) =>
                                  i === idx ? { ...v, stock: Number(e.target.value) } : v,
                                ),
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg tabular-nums"
                          />
                        </div>
                      </div>

                      {/* Variation Images */}
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#5C4B3E]">
                            Variation Gallery ({variation.images.length})
                          </span>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3ECE1] text-[#14110F] text-xs font-medium hover:bg-[#E6DAC8] cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-[#9C6B29]" />
                            <span>
                              {uploadingVarIdx === idx
                                ? `Uploading ${uploadProgress}%`
                                : 'Upload Images'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => handleUploadVariationImage(idx, e.target.files)}
                            />
                          </label>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          {variation.images.map((imgUrl, imgIdx) => (
                            <div
                              key={`${variation.id}-thumb-${imgIdx}`}
                              className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#E6DAC8]"
                            >
                              <img
                                src={imgUrl}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setPVariations((prev) =>
                                    prev.map((v, i) =>
                                      i === idx
                                        ? {
                                            ...v,
                                            images: v.images.filter((_, j) => j !== imgIdx),
                                          }
                                        : v,
                                    ),
                                  )
                                }
                                aria-label="Remove image"
                                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-[#14110F]/80 text-white flex items-center justify-center text-[10px] cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <input
                            type="url"
                            value={newImageUrls[idx] || ''}
                            onChange={(e) =>
                              setNewImageUrls((prev) => ({ ...prev, [idx]: e.target.value }))
                            }
                            placeholder="Or paste image URL..."
                            className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const url = (newImageUrls[idx] || '').trim();
                              if (!url) return;
                              setPVariations((prev) =>
                                prev.map((v, i) =>
                                  i === idx ? { ...v, images: [...v.images, url] } : v,
                                ),
                              );
                              setNewImageUrls((prev) => ({ ...prev, [idx]: '' }));
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#DFD2C0] text-xs font-medium hover:bg-[#F3ECE1] cursor-pointer"
                          >
                            Add URL
                          </button>
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (!e.target.value) return;
                              const chosen = e.target.value;
                              setPVariations((prev) =>
                                prev.map((v, i) =>
                                  i === idx ? { ...v, images: [...v.images, chosen] } : v,
                                ),
                              );
                              e.target.value = '';
                            }}
                            className="px-2.5 py-1.5 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg cursor-pointer"
                          >
                            <option value="">+ Studio Asset</option>
                            <option value={STUDIO_GALLERY_IMAGES.daisyIvory}>
                              Daisy Crochet Ivory
                            </option>
                            <option value={STUDIO_GALLERY_IMAGES.daisyBlack}>
                              Daisy Crochet Noir
                            </option>
                            <option value={STUDIO_GALLERY_IMAGES.quiltedBlack}>
                              Diamond Crochet Noir
                            </option>
                            <option value={STUDIO_GALLERY_IMAGES.classicCaramel}>
                              Caramel Crochet Tote
                            </option>
                            <option value={STUDIO_GALLERY_IMAGES.miniBowChampagne}>
                              Mini Bow Champagne
                            </option>
                            <option value={STUDIO_GALLERY_IMAGES.heroIvory}>
                              Atelier Ivory Bag
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6DAC8]">
                <button
                  type="button"
                  onClick={closeProductModal}
                  className="px-5 py-2.5 rounded-xl border border-[#DFD2C0] text-sm font-medium text-[#4A3B30] hover:bg-[#F3ECE1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] disabled:opacity-60 cursor-pointer"
                >
                  {savingProduct
                    ? 'Saving...'
                    : isCreatingProduct
                      ? 'Publish Product'
                      : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY EDITOR MODAL */}
      {(isCreatingCategory || editingCategory) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={closeCategoryModal}
            className="fixed inset-0 bg-[#14110F]/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FAF6F0] rounded-2xl border border-[#E6DAC8] shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6DAC8] mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#14110F]">
                {isCreatingCategory ? 'Add Custom Category' : `Edit: ${editingCategory?.name}`}
              </h2>
              <button
                type="button"
                onClick={closeCategoryModal}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#EFE6D8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="e.g., Bridal Clutches, Embroidered Totes"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  placeholder="Short description of this category..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={cOrder}
                    onChange={(e) => setCOrder(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg tabular-nums"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#14110F] pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cActive}
                    onChange={(e) => setCActive(e.target.checked)}
                    className="accent-[#14110F]"
                  />
                  Show Category on Storefront
                </label>
              </div>

              <div className="space-y-3 bg-white p-4 rounded-xl border border-[#E6DAC8]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C4B3E]">Category Image</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3ECE1] text-[#14110F] text-xs font-medium hover:bg-[#E6DAC8] cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#9C6B29]" />
                    <span>{uploadingCatImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadCategoryImg(e.target.files)}
                    />
                  </label>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={cImage || STUDIO_GALLERY_IMAGES.daisyIvory}
                    alt="Category preview"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover border border-[#E6DAC8] bg-[#F5EFE6] shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={cImage}
                      onChange={(e) => setCImage(e.target.value)}
                      placeholder="Image URL..."
                      className="w-full px-3 py-1.5 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg"
                    />
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) {
                          setCImage(e.target.value);
                          e.target.value = '';
                        }
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg cursor-pointer"
                    >
                      <option value="">Choose Studio Photo...</option>
                      <option value={STUDIO_GALLERY_IMAGES.daisyIvory}>Daisy Crochet Ivory</option>
                      <option value={STUDIO_GALLERY_IMAGES.daisyBlack}>Daisy Crochet Noir</option>
                      <option value={STUDIO_GALLERY_IMAGES.quiltedBlack}>Diamond Crochet Noir</option>
                      <option value={STUDIO_GALLERY_IMAGES.classicCaramel}>Caramel Crochet Tote</option>
                      <option value={STUDIO_GALLERY_IMAGES.miniBowChampagne}>Mini Bow Champagne</option>
                      <option value={STUDIO_GALLERY_IMAGES.heroIvory}>Atelier Ivory Bag</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6DAC8]">
                <button
                  type="button"
                  onClick={closeCategoryModal}
                  className="px-5 py-2.5 rounded-xl border border-[#DFD2C0] text-sm font-medium text-[#4A3B30] hover:bg-[#F3ECE1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="px-6 py-2.5 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] disabled:opacity-60 cursor-pointer"
                >
                  {savingCategory
                    ? 'Saving...'
                    : isCreatingCategory
                      ? 'Create Category'
                      : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 bg-[#14110F]/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#E6DAC8] shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#F1E8DC] pb-4">
              <div>
                <p className="text-xs text-[#7D6B5D]">Order Details</p>
                <h2 className="font-mono text-xl font-semibold text-[#14110F]">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F3ECE1] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FAF6F0] p-4 rounded-xl border border-[#E6DAC8]">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase text-[#7D6B5D]">Customer</p>
                <p className="font-semibold text-[#14110F]">{selectedOrder.customerName}</p>
                <p className="text-[#5C4B3E]">{selectedOrder.phone}</p>
                <p className="text-[#5C4B3E]">{selectedOrder.email}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase text-[#7D6B5D]">Delivery</p>
                <p className="text-[#14110F]">{selectedOrder.address}</p>
                <p className="font-medium text-[#14110F]">{selectedOrder.city}</p>
                {selectedOrder.notes && (
                  <p className="text-xs text-[#9C6B29]">Note: {selectedOrder.notes}</p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase text-[#7D6B5D]">Items</p>
              {selectedOrder.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.variantId}-${idx}`}
                  className="flex items-center justify-between gap-3 py-2 border-b border-[#F1E8DC] text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover bg-[#F5EFE6]"
                    />
                    <div>
                      <p className="font-medium text-[#14110F]">{item.productName}</p>
                      <p className="text-xs text-[#7D6B5D]">
                        {item.colorName} · SKU {item.sku} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {selectedOrder.status === 'Cancelled' && (
              <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#F5C2C2] text-sm text-[#842029] space-y-1">
                <p className="font-semibold">Order Cancelled</p>
                <p className="text-xs">
                  <strong>Reason:</strong>{' '}
                  {selectedOrder.cancellationReason || 'No reason provided.'}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#F1E8DC]">
              <div className="text-sm tabular-nums space-y-0.5">
                <p className="text-[#5C4B3E]">
                  Subtotal: {formatPrice(selectedOrder.subtotal)} · Shipping:{' '}
                  {formatPrice(selectedOrder.shippingFee)}
                </p>
                <p className="text-base font-semibold text-[#14110F]">
                  Total ({selectedOrder.paymentMethod}): {formatPrice(selectedOrder.totalAmount)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedOrder.status === 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => setHideOrderConfirm(selectedOrder)}
                    className="px-3 py-2 rounded-lg border border-[#F5C2C2] text-xs font-semibold text-[#991B1B] hover:bg-[#FDF2F2] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide from Admin
                  </button>
                )}
                <span className="text-xs text-[#5C4B3E]">Status:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) =>
                    handleOrderStatusChange(selectedOrder, e.target.value as OrderStatus)
                  }
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-[#14110F] bg-[#FAF6F0] cursor-pointer"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE PRODUCT / CATEGORY CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !deletingItem && setDeleteConfirm(null)}
            className="fixed inset-0 bg-[#14110F]/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E6DAC8] shadow-2xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FDF2F2] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[#991B1B]" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-[#14110F]">
                  {deleteConfirm.type === 'product' ? 'Delete Product?' : 'Delete Category?'}
                </h2>
                <p className="text-sm text-[#5C4B3E]">
                  Are you sure you want to permanently delete{' '}
                  <strong className="text-[#14110F]">&ldquo;{deleteConfirm.item.name}&rdquo;</strong>?
                </p>
                <p className="text-xs text-[#7D6B5D]">
                  {deleteConfirm.type === 'product'
                    ? 'This will remove the product from your live store immediately and cannot be undone.'
                    : 'This category will be removed from your storefront and product category dropdown.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deletingItem}
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-xl border border-[#DFD2C0] text-xs font-semibold text-[#4A3B30] hover:bg-[#F3ECE1] cursor-pointer disabled:opacity-60"
              >
                No, Keep It
              </button>
              <button
                type="button"
                disabled={deletingItem}
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-xl bg-[#991B1B] text-white text-xs font-semibold hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60"
              >
                {deletingItem ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CANCEL ORDER REASON MODAL */}
      {cancellingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !submittingCancel && setCancellingOrder(null)}
            className="fixed inset-0 bg-[#14110F]/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E6DAC8] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#F1E8DC] pb-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#991B1B] font-semibold">
                  Cancel Order
                </p>
                <h2 className="font-mono text-lg font-semibold text-[#14110F]">
                  {cancellingOrder.orderNumber} · {cancellingOrder.customerName}
                </h2>
              </div>
              <button
                type="button"
                disabled={submittingCancel}
                onClick={() => setCancellingOrder(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F3ECE1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancelOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
                  Cancellation Reason (Type your reason)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={cancelReasonText}
                  onChange={(e) => setCancelReasonText(e.target.value)}
                  placeholder="e.g., Customer requested cancellation, out of yarn stock, unreachable phone number..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-xl focus:outline-none focus:border-[#B88642]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#4A3B30] cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideAfterCancel}
                  onChange={(e) => setHideAfterCancel(e.target.checked)}
                  className="accent-[#14110F]"
                />
                Hide this cancelled order from the Admin page immediately
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={submittingCancel}
                  onClick={() => setCancellingOrder(null)}
                  className="px-4 py-2 rounded-xl border border-[#DFD2C0] text-xs font-semibold text-[#4A3B30] hover:bg-[#F3ECE1] cursor-pointer disabled:opacity-60"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submittingCancel}
                  className="px-5 py-2 rounded-xl bg-[#991B1B] text-white text-xs font-semibold hover:bg-[#7F1D1D] cursor-pointer disabled:opacity-60"
                >
                  {submittingCancel ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HIDE CANCELLED ORDER CONFIRMATION MODAL */}
      {hideOrderConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !hidingOrder && setHideOrderConfirm(null)}
            className="fixed inset-0 bg-[#14110F]/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E6DAC8] shadow-2xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F3ECE1] flex items-center justify-center shrink-0">
                <EyeOff className="w-5 h-5 text-[#9C6B29]" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-[#14110F]">
                  Hide Cancelled Order from Admin?
                </h2>
                <p className="text-sm text-[#5C4B3E]">
                  Order <strong className="font-mono text-[#14110F]">{hideOrderConfirm.orderNumber}</strong> will be permanently hidden from the Admin dashboard and will not appear here again.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={hidingOrder}
                onClick={() => setHideOrderConfirm(null)}
                className="px-4 py-2 rounded-xl border border-[#DFD2C0] text-xs font-semibold text-[#4A3B30] hover:bg-[#F3ECE1] cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={hidingOrder}
                onClick={handleConfirmHideOrder}
                className="px-5 py-2 rounded-xl bg-[#14110F] text-[#FAF6F0] text-xs font-semibold hover:bg-[#3D2B1F] cursor-pointer disabled:opacity-60"
              >
                {hidingOrder ? 'Hiding...' : 'Yes, Hide Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
