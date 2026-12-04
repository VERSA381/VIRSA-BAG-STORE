import React from 'react';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { QuickViewModal } from './components/QuickViewModal';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { StoryPage } from './pages/StoryPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

function StorefrontRouter() {
  const { route } = useStore();
  const path = route.split('?')[0] || '#/';

  let page: React.ReactNode = <HomePage />;

  if (path === '#/' || path === '' || path === '#') {
    page = <HomePage />;
  } else if (path === '#/shop') {
    page = <ShopPage />;
  } else if (path.startsWith('#/product/')) {
    const slug = decodeURIComponent(path.replace('#/product/', ''));
    page = <ProductDetailPage slug={slug} />;
  } else if (path === '#/cart') {
    page = <CartPage />;
  } else if (path === '#/checkout') {
    page = <CheckoutPage />;
  } else if (path === '#/track-order') {
    page = <TrackOrderPage />;
  } else if (path === '#/story') {
    page = <StoryPage />;
  } else if (path === '#/admin') {
    page = <AdminPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#14110F]">
      <Navbar />
      <main className="flex-1">{page}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
