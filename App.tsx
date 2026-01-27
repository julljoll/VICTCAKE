
import React, { useState, useEffect, lazy, Suspense } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Store from './components/Store';
import MobilePayment from './components/PurchaseSection';
import CookieConsent from './components/CookieConsent';
import LoginModal from './components/LoginModal';
import { DEFAULT_PRODUCTS } from './constants';
import { supabaseService } from './services/supabase';

const AdminPanel = lazy(() => import('./components/AdminPanel'));

const LoadingScreen = () => (
  <div className="flex justify-center items-center min-h-screen bg-background-dark fixed inset-0 z-50">
    <div className="flex flex-col items-center gap-4">
      <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      <p className="font-display text-2xl text-white tracking-widest animate-pulse">CARGANDO...</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const [view, setView] = useState<'main' | 'admin'>('main');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [exchangeRate, setExchangeRate] = useState<number>(() => {
    const saved = localStorage.getItem('appstore_bcv_rate');
    return saved ? parseFloat(saved) : 355;
  });

  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      
      let loadedProducts = null;
      let loadedOrders = null;

      // 1. Try Supabase
      if (supabaseService.isConfigured()) {
        try {
          console.log("Loading from Supabase...");
          loadedProducts = await supabaseService.getProducts();
          loadedOrders = await supabaseService.getOrders();
        } catch (e) {
          console.error("Supabase Load Error", e);
        }
      }

      // Process Loaded Data
      if (loadedProducts && loadedProducts.length > 0) {
        setProducts(loadedProducts.map((p: any) => ({
             ...p,
             price: parseFloat(p.price),
             stock: parseInt(p.stock)
         })));
      } else {
         // Fallback to local storage or Defaults if DB is empty or failed
         const savedProds = localStorage.getItem('appstore_products');
         if (savedProds) {
            setProducts(JSON.parse(savedProds));
         } else {
            // If DB is empty and no local storage, use Defaults (User likely just set up DB)
            setProducts(DEFAULT_PRODUCTS);
         }
      }

      if (loadedOrders) {
         setOrders(loadedOrders.map((o: any) => ({
             id: parseInt(o.id),
             date: o.date,
             status: o.status,
             productName: o.product_name || o.productName, // Handle snake_case vs camelCase
             amountUsd: parseFloat(o.amount_usd || o.amountUsd),
             amountBs: parseFloat(o.amount_bs || o.amountBs),
             clientName: o.client_name || o.clientName,
             clientId: o.client_id || o.clientId,
             clientPhone: o.client_phone || o.clientPhone,
             clientEmail: o.client_email || o.clientEmail,
             bank: o.bank,
             reference: o.reference,
             receiptName: o.receipt_name || o.receiptName,
             receiptImage: o.receipt_image || o.receiptImage
         })));
      } else {
         const savedOrders = localStorage.getItem('appstore_orders');
         if (savedOrders) setOrders(JSON.parse(savedOrders));
      }
      
      setIsLoading(false);
    };

    loadData();
  }, [view]);

  const handleUpdateRate = (newRate: number) => {
    setExchangeRate(newRate);
    localStorage.setItem('appstore_bcv_rate', newRate.toString());
  };

  const handleUpdateProducts = async (updatedProducts: typeof DEFAULT_PRODUCTS) => {
    setProducts(updatedProducts);
    localStorage.setItem('appstore_products', JSON.stringify(updatedProducts));
    
    // Save to Supabase (Upsert)
    if (supabaseService.isConfigured()) {
        await supabaseService.saveProducts(updatedProducts);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    const updatedProducts = products.filter(p => p.id !== id);
    setProducts(updatedProducts);
    localStorage.setItem('appstore_products', JSON.stringify(updatedProducts));

    if (supabaseService.isConfigured()) {
        try {
            await supabaseService.deleteProduct(id);
        } catch (error) {
            console.error("Failed to delete product from DB", error);
            alert("Error eliminando de la base de datos.");
        }
    }
  };

  const handleDeleteOrder = async (id: number) => {
    const updatedOrders = orders.filter(o => o.id !== id);
    setOrders(updatedOrders);
    
    // Safe storage update
    try {
        localStorage.setItem('appstore_orders', JSON.stringify(updatedOrders));
    } catch(e) { console.warn("Local storage full, skipping save"); }

    if (supabaseService.isConfigured()) {
        try {
            await supabaseService.deleteOrder(id);
        } catch (error) {
            console.error("Failed to delete order from DB", error);
            alert("Error eliminando orden de la base de datos.");
        }
    }
  };

  const syncToGoogleSheets = async (order: any) => {
    const sheetUrl = localStorage.getItem('appstore_sheet_url');
    if (!sheetUrl) return;
    try {
      await fetch(sheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
    } catch (error) {
      console.error('Failed to sync to sheets', error);
    }
  };

  const handleRegisterPurchase = async (orderData: any) => {
    const newOrder = {
        id: Date.now(),
        date: new Date().toISOString(),
        status: 'pending', 
        ...orderData
    };
    
    // Optimistic Update
    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    
    try {
        localStorage.setItem('appstore_orders', JSON.stringify(updatedOrders));
    } catch(e) {
        console.warn("Storage Quota Exceeded - Order only in memory/DB", e);
    }

    // Update Stock Locally
    let updatedProducts = [...products];
    if (orderData.productName) {
        updatedProducts = products.map((p: any) => {
            if (p.name === orderData.productName && p.stock > 0) {
                return { ...p, stock: p.stock - 1 };
            }
            return p;
        });
        setProducts(updatedProducts);
        localStorage.setItem('appstore_products', JSON.stringify(updatedProducts));
    }

    // Sync to Supabase
    if (supabaseService.isConfigured()) {
         try {
             await supabaseService.createOrder(newOrder);
             if (orderData.productName) {
                 const prod = updatedProducts.find(p => p.name === orderData.productName);
                 if (prod) await supabaseService.updateStock(prod.id, prod.stock);
             }
         } catch (err) {
             console.error("Supabase Sync Failed", err);
             // We don't revert optimistic update because local storage might have saved it, 
             // but we warn the user.
             alert("⚠️ Tu orden se guardó en el dispositivo, pero hubo un error sincronizando con la nube. Por favor, contacta a soporte si persiste.");
             throw err; // Re-throw so PurchaseSection knows
         }
    }
  };

  const handleVerifyOrder = async (orderId: number) => {
    let orderToSync = null;
    const updatedOrders = orders.map(order => {
      if (order.id === orderId) {
        const updatedOrder = { ...order, status: 'verified' };
        orderToSync = updatedOrder;
        return updatedOrder;
      }
      return order;
    });
    setOrders(updatedOrders);
    
    try {
        localStorage.setItem('appstore_orders', JSON.stringify(updatedOrders));
    } catch(e) { console.warn("Local storage full"); }

    if (orderToSync) {
        syncToGoogleSheets(orderToSync);
        if (supabaseService.isConfigured()) {
            await supabaseService.updateOrderStatus(orderId, 'verified');
        }
    }
  };

  const handleNavigate = (targetView: 'main' | 'admin') => {
    if (targetView === 'admin' && view !== 'admin') {
      setIsLoginModalOpen(true);
    } else {
      setView(targetView);
      window.scrollTo(0, 0);
    }
  };

  const handleLoginSuccess = () => {
    setView('admin');
    setIsLoginModalOpen(false);
    window.scrollTo(0, 0);
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <div className="font-display min-h-screen text-slate-900 dark:text-slate-100">
      <Header currentView={view} onNavigate={handleNavigate} />
      
      {/* Changed: Removed global max-w-7xl to allow full width Hero */}
      <main className="relative z-10 w-full flex flex-col pb-12">
        {view === 'main' ? (
          <>
            <Hero />
            {/* Constrained container for Store and Payment */}
            <div className="w-full max-w-7xl mx-auto flex flex-col gap-10 px-4">
                <Store 
                    products={products}
                    onSelectProduct={setSelectedProduct} 
                    exchangeRate={exchangeRate} 
                />
                <MobilePayment 
                    selectedProduct={selectedProduct} 
                    exchangeRate={exchangeRate}
                    onRegisterPurchase={handleRegisterPurchase} 
                />
            </div>
          </>
        ) : (
          <Suspense fallback={<LoadingScreen />}>
             {/* AdminPanel manages its own internal container */}
            <AdminPanel 
                currentRate={exchangeRate} 
                onUpdateRate={handleUpdateRate}
                products={products}
                onUpdateProducts={handleUpdateProducts}
                onDeleteProduct={handleDeleteProduct}
                orders={orders}
                onVerifyOrder={handleVerifyOrder}
                onDeleteOrder={handleDeleteOrder}
            />
          </Suspense>
        )}
      </main>
      
      {view === 'main' && (
        <footer className="w-full border-t border-stone-200 dark:border-slate-800 bg-white dark:bg-background-dark py-8 px-4 text-center">
            <div className="max-w-7xl mx-auto flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-2 opacity-50">
                <div className="size-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
                     <span className="material-symbols-outlined text-sm">cake</span>
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-300">Victcake</span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-500">
                © 2024 Victcake. Todos los derechos reservados.
            </p>
            </div>
        </footer>
      )}

      <CookieConsent />
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default App;
