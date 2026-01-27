
import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabase';
import { DEFAULT_PRODUCTS } from '../constants';

interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    image: string;
    features: string[];
}

interface Order {
    id: number;
    date: string;
    status?: 'pending' | 'verified';
    productName: string;
    amountUsd: number;
    amountBs: number;
    clientName: string;
    clientId: string;
    clientPhone: string;
    clientEmail: string;
    bank: string;
    reference: string;
    receiptName: string;
    receiptImage?: string; // Base64 string
}

interface AdminPanelProps {
  currentRate?: number;
  onUpdateRate?: (rate: number) => void;
  products?: Product[];
  onUpdateProducts?: (products: Product[]) => void;
  onDeleteProduct?: (id: number) => void;
  orders?: Order[];
  onVerifyOrder?: (id: number) => void;
  onDeleteOrder?: (id: number) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
    currentRate = 45.5, 
    onUpdateRate, 
    products = [], 
    onUpdateProducts, 
    onDeleteProduct, 
    orders = [], 
    onVerifyOrder,
    onDeleteOrder
}) => {
  const [rateInput, setRateInput] = useState(currentRate.toString());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Product>({ id: 0, name: '', price: 0, stock: 0, image: '', features: [] });
  const [featuresInput, setFeaturesInput] = useState('');
  
  // Settings States
  const [sheetUrl, setSheetUrl] = useState('');
  const [sbUrl, setSbUrl] = useState('');
  const [sbKey, setSbKey] = useState('');
  const [msg, setMsg] = useState('');

  // Receipt Modal State
  const [selectedReceipt, setSelectedReceipt] = useState<Order | null>(null);

  useEffect(() => {
    setRateInput(currentRate.toString());
    setSheetUrl(localStorage.getItem('appstore_sheet_url') || '');
    
    // Load effective configuration (Defaults or LocalStorage)
    const config = supabaseService.getConfig();
    setSbUrl(config.url);
    setSbKey(config.key);
  }, [currentRate]);

  const handleSaveRate = () => {
    onUpdateRate?.(parseFloat(rateInput));
    setMsg('Tasa actualizada');
    setTimeout(() => setMsg(''), 2000);
  };

  const handleProductSave = (e: React.FormEvent) => {
      e.preventDefault();
      const newFeatures = featuresInput.split('\n').filter(f => f.trim());
      const newProduct = { ...editForm, features: newFeatures };
      
      let updatedList;
      if (editingId === 0) {
          const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
          updatedList = [...products, { ...newProduct, id: newId }];
      } else {
          updatedList = products.map(p => p.id === editingId ? newProduct : p);
      }
      onUpdateProducts?.(updatedList);
      setEditingId(null);
  };

  const handleSaveSupabase = async () => {
      localStorage.setItem('appstore_supabase_url', sbUrl);
      localStorage.setItem('appstore_supabase_key', sbKey);
      alert('Credenciales Supabase Guardadas.');
      
      // Force reload of client with new creds
      window.location.reload();
  };

  const handleSeedDatabase = async () => {
      if (!supabaseService.isConfigured()) {
          alert("Primero guarda las credenciales de Supabase.");
          return;
      }
      
      if (confirm("⚠️ ¿Cargar productos por defecto a Supabase?\n\nEsto insertará los productos originales (Red Velvet, Chocolate, etc.) en la base de datos. Si ya existen productos con el mismo ID, se actualizarán.")) {
          try {
              await supabaseService.saveProducts(DEFAULT_PRODUCTS);
              onUpdateProducts?.(DEFAULT_PRODUCTS);
              alert("✅ Productos cargados correctamente a la base de datos.");
          } catch (e: any) {
              alert("Error cargando productos: " + e.message + "\n\nVerifica que hayas ejecutado el SQL de instalación.");
          }
      }
  };

  const handleCopySQL = () => {
      navigator.clipboard.writeText(supabaseService.getSetupSQL());
      alert("✅ SQL Copiado al portapapeles.\n\nInstrucciones:\n1. Ve a Supabase -> SQL Editor\n2. Pega el código\n3. Dale clic a RUN");
  };

  const handleDeleteProductClick = (id: number) => {
      if(window.confirm('¿Estás seguro de que quieres eliminar este producto? Esta acción también lo borrará de Supabase.')) {
          onDeleteProduct?.(id);
      }
  };

  const handleDeleteOrderClick = (id: number) => {
      if(window.confirm('¿Eliminar esta orden permanentemente?')) {
          onDeleteOrder?.(id);
      }
  };

  const handleResetDefaults = () => {
      if(window.confirm("⚠️ ¿Restaurar inventario local a valores de fábrica? \n\nEsto reemplazará la lista actual en tu pantalla con los productos por defecto.")) {
          onUpdateProducts?.(DEFAULT_PRODUCTS);
      }
  };

  return (
    <div className="min-h-screen bg-brand-dark pt-24 px-4 pb-12 relative">
      <div className="container mx-auto max-w-7xl">
        <h1 className="font-display text-5xl text-white mb-10 border-b border-white/10 pb-4">Panel de Control</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 shadow-lg">
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Inventario Total</p>
                <p className="text-4xl font-display text-white">{products.length} <span className="text-sm text-gray-500 font-sans">Productos</span></p>
            </div>
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 shadow-lg">
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Valor Estimado</p>
                <p className="text-4xl font-display text-brand-primary">${products.reduce((acc, p) => acc + (p.price * p.stock), 0).toLocaleString()}</p>
            </div>
            <div className="col-span-1 md:col-span-2 bg-gradient-to-r from-brand-surface to-brand-border rounded-2xl p-6 flex items-center justify-between border border-brand-border">
                <div>
                    <p className="text-white text-sm font-bold uppercase tracking-widest mb-1">Tasa de Cambio (BCV)</p>
                    <p className="text-xs text-gray-400">Afecta todos los precios en Bs.</p>
                </div>
                <div className="flex gap-2">
                    <input type="number" step="0.01" className="w-24 bg-black border border-gray-600 rounded-lg px-3 py-2 text-white font-mono font-bold text-right focus:border-brand-primary outline-none" 
                        value={rateInput} onChange={e => setRateInput(e.target.value)} />
                    <button onClick={handleSaveRate} className="bg-brand-primary text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors uppercase text-sm">Guardar</button>
                </div>
            </div>
        </div>

        {/* Configuration Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
            {/* Google Sheets */}
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6">
                 <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div> Google Sheets
                 </h3>
                 <div className="flex gap-2">
                    <input type="text" placeholder="Script URL" className="flex-1 bg-black border border-brand-border rounded p-2 text-xs text-white focus:border-green-500 outline-none"
                        value={sheetUrl} onChange={e => setSheetUrl(e.target.value)} />
                    <button onClick={() => localStorage.setItem('appstore_sheet_url', sheetUrl)} className="bg-white/10 text-white px-3 text-xs font-bold rounded hover:bg-white/20">SAVE</button>
                 </div>
            </div>
            
            {/* Supabase */}
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <svg className="w-16 h-16 text-emerald-500" viewBox="0 0 24 24" fill="currentColor"><path d="M2.6 10.59L8.38 2.2C8.81 1.58 9.94 1.7 10.15 2.44L12.3 9.95L19.49 5.92C20.35 5.43 21.41 6.22 21.14 7.18L15.62 21.8C15.19 22.42 14.06 22.3 13.85 21.56L11.7 14.05L4.51 18.08C3.65 18.57 2.59 17.78 2.86 16.82L2.6 10.59Z"/></svg>
                 </div>
                 <h3 className="text-white font-bold mb-2 flex items-center gap-2 relative z-10">Supabase</h3>
                 
                 <div className="flex gap-2 mb-2 relative z-20">
                     <button onClick={handleCopySQL} className="flex-1 bg-gray-800 border border-gray-600 hover:bg-gray-700 text-gray-300 py-1.5 px-3 rounded text-xs font-mono flex items-center justify-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                        Copiar SQL
                     </button>
                     <button onClick={handleSeedDatabase} className="flex-1 bg-emerald-600/20 border border-emerald-600/50 hover:bg-emerald-600/30 text-emerald-400 py-1.5 px-3 rounded text-xs font-bold flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-sm">cloud_upload</span>
                        Cargar Productos Default
                     </button>
                 </div>

                 <input type="text" placeholder="URL (https://xyz.supabase.co)" className="w-full bg-black border border-brand-border rounded p-2 text-xs text-white font-mono mb-2"
                        value={sbUrl} onChange={e => setSbUrl(e.target.value)} />
                 <input type="password" placeholder="Anon Key" className="w-full bg-black border border-brand-border rounded p-2 text-xs text-white font-mono mb-2"
                        value={sbKey} onChange={e => setSbKey(e.target.value)} />
                 <button onClick={handleSaveSupabase} className="w-full bg-emerald-600 text-white py-2 text-xs font-bold rounded hover:bg-emerald-500 relative z-10 uppercase tracking-widest">
                    Guardar Credenciales
                 </button>
            </div>
        </div>

        {/* Inventory */}
        <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden mb-10 shadow-xl">
            <div className="p-6 border-b border-brand-border flex justify-between items-center bg-black/20">
                <h3 className="text-xl text-white font-display">Inventario</h3>
                <div className="flex gap-2">
                    <button onClick={handleResetDefaults} className="bg-white/5 border border-white/10 text-gray-400 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2">
                        Restaurar Local
                    </button>
                    <button onClick={() => { setEditingId(0); setEditForm({id:0,name:'',price:0,stock:10,image:'',features:[]}); setFeaturesInput(''); document.getElementById('edit-form')?.scrollIntoView(); }} 
                        className="bg-brand-primary text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-blue-600">+ Nuevo</button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-brand-border">
                <div className="lg:col-span-2 max-h-[500px] overflow-y-auto p-4 space-y-2">
                    {products.map(p => (
                        <div key={p.id} className="flex items-center gap-4 bg-black/40 p-3 rounded-xl border border-transparent hover:border-brand-border transition-colors group">
                            <img src={p.image} className="w-12 h-12 rounded-lg object-cover bg-gray-800" />
                            <div className="flex-grow">
                                <p className="text-white font-bold">{p.name}</p>
                                <p className="text-xs text-gray-500">${p.price} · Stock: <span className={p.stock < 5 ? 'text-red-400' : 'text-green-400'}>{p.stock}</span></p>
                            </div>
                            <button onClick={() => { setEditingId(p.id); setEditForm(p); setFeaturesInput(p.features.join('\n')); document.getElementById('edit-form')?.scrollIntoView(); }} className="text-brand-primary text-xs font-bold uppercase px-3 py-1 rounded bg-brand-primary/10 hover:bg-brand-primary hover:text-white transition-colors">Editar</button>
                            <button onClick={() => handleDeleteProductClick(p.id)} className="text-gray-600 hover:text-red-500 p-2 hover:bg-red-500/10 rounded transition-colors" title="Eliminar">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    ))}
                </div>
                
                <div id="edit-form" className="p-6 bg-black/20">
                    {editingId !== null ? (
                        <form onSubmit={handleProductSave} className="space-y-4">
                            <p className="text-brand-primary font-bold uppercase text-xs tracking-widest mb-4">{editingId === 0 ? 'Crear Producto' : 'Editar Producto'}</p>
                            <input required placeholder="Nombre" className="w-full bg-black border border-brand-border rounded p-2 text-white text-sm" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                            <div className="flex gap-2">
                                <input required type="number" placeholder="Precio $" className="w-1/2 bg-black border border-brand-border rounded p-2 text-white text-sm" value={editForm.price || ''} onChange={e => setEditForm({...editForm, price: parseFloat(e.target.value)})} />
                                <input required type="number" placeholder="Stock" className="w-1/2 bg-black border border-brand-border rounded p-2 text-white text-sm" value={editForm.stock || ''} onChange={e => setEditForm({...editForm, stock: parseInt(e.target.value)})} />
                            </div>
                            <input required placeholder="URL Imagen" className="w-full bg-black border border-brand-border rounded p-2 text-white text-sm" value={editForm.image} onChange={e => setEditForm({...editForm, image: e.target.value})} />
                            <textarea placeholder="Características (1 por línea)" rows={5} className="w-full bg-black border border-brand-border rounded p-2 text-white text-sm" value={featuresInput} onChange={e => setFeaturesInput(e.target.value)} />
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setEditingId(null)} className="flex-1 bg-gray-800 text-white py-2 rounded text-xs font-bold uppercase">Cancelar</button>
                                <button type="submit" className="flex-1 bg-brand-primary text-white py-2 rounded text-xs font-bold uppercase">Guardar</button>
                            </div>
                        </form>
                    ) : (
                        <div className="h-full flex items-center justify-center text-gray-600 text-sm">Selecciona un producto</div>
                    )}
                </div>
            </div>
        </div>
        
        {/* Orders Table */}
        <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden shadow-xl">
             <div className="p-6 border-b border-brand-border bg-black/20">
                <h3 className="text-xl text-white font-display">Ordenes Recientes</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs text-gray-500 uppercase bg-black/40">
                        <tr>
                            <th className="px-6 py-4">Fecha</th>
                            <th className="px-6 py-4">Cliente</th>
                            <th className="px-6 py-4">Detalle</th>
                            <th className="px-6 py-4">Monto</th>
                            <th className="px-6 py-4">Comprobante</th>
                            <th className="px-6 py-4">Estado</th>
                            <th className="px-6 py-4 text-center">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                        {orders.map(o => (
                            <tr key={o.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4">{new Date(o.date).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <div className="font-bold text-white">{o.clientName}</div>
                                    <div className="text-xs">{o.clientPhone}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-brand-primary">{o.productName}</div>
                                    <div className="text-xs">Ref: {o.reference}</div>
                                </td>
                                <td className="px-6 py-4 font-mono text-white">${o.amountUsd}</td>
                                <td className="px-6 py-4">
                                    <button 
                                        onClick={() => setSelectedReceipt(o)}
                                        className="flex items-center gap-1 text-xs text-blue-400 hover:text-white transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        Ver
                                    </button>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${o.status === 'verified' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                        {o.status === 'verified' ? 'Verificado' : 'Pendiente'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-2">
                                        {o.status !== 'verified' && (
                                            <button onClick={() => onVerifyOrder?.(o.id)} className="text-green-400 hover:text-green-300 font-bold text-xs uppercase border border-green-500/30 px-3 py-1 rounded hover:bg-green-500/10 transition-colors" title="Aprobar Pago">
                                                ✓
                                            </button>
                                        )}
                                        <button onClick={() => handleDeleteOrderClick(o.id)} className="text-gray-500 hover:text-red-500 p-1" title="Eliminar Orden">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Receipt Modal */}
        {selectedReceipt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4" onClick={() => setSelectedReceipt(null)}>
                <div className="bg-brand-surface border border-brand-border rounded-2xl max-w-4xl w-full p-6 relative shadow-2xl overflow-y-auto max-h-[90vh]" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setSelectedReceipt(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white z-10 p-2 bg-black/50 rounded-full">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                    
                    <h3 className="font-display text-2xl text-white mb-6 border-b border-brand-border pb-2">Detalle de Pago</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Column 1: Image */}
                        <div className="flex flex-col items-center">
                            <div className="w-full bg-black/50 rounded-xl border border-brand-border overflow-hidden flex items-center justify-center min-h-[300px]">
                                {selectedReceipt.receiptImage ? (
                                    <img src={selectedReceipt.receiptImage} alt="Comprobante" className="max-w-full max-h-[500px] object-contain" />
                                ) : (
                                    <div className="text-center p-8">
                                        <p className="text-gray-500 mb-2">Sin imagen adjunta</p>
                                        <p className="text-xs text-gray-600">Formato anterior o error de carga</p>
                                    </div>
                                )}
                            </div>
                            <div className="mt-2 text-center w-full">
                                <p className="text-xs text-gray-500 font-mono break-all bg-black/30 p-2 rounded">
                                    Archivo: {selectedReceipt.receiptName}
                                </p>
                                <p className="text-[10px] text-gray-600 mt-1">
                                    Ruta simulada: /root/img_capture/{selectedReceipt.receiptName}
                                </p>
                            </div>
                        </div>

                        {/* Column 2: Data */}
                        <div className="space-y-6">
                            <div className="bg-black/30 rounded-xl p-4 border border-brand-border/50">
                                <h4 className="text-brand-primary font-bold uppercase text-xs tracking-widest mb-3">Datos del Cliente</h4>
                                <div className="space-y-2 text-sm">
                                    <p className="flex justify-between"><span className="text-gray-500">Nombre:</span> <span className="text-white font-bold">{selectedReceipt.clientName}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-500">Cédula/RIF:</span> <span className="text-white font-mono">{selectedReceipt.clientId}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-500">Teléfono:</span> <span className="text-white font-mono">{selectedReceipt.clientPhone}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-500">Email:</span> <span className="text-white">{selectedReceipt.clientEmail}</span></p>
                                </div>
                            </div>

                            <div className="bg-black/30 rounded-xl p-4 border border-brand-border/50">
                                <h4 className="text-brand-primary font-bold uppercase text-xs tracking-widest mb-3">Datos de Transacción</h4>
                                <div className="space-y-2 text-sm">
                                    <p className="flex justify-between"><span className="text-gray-500">Banco Emisor:</span> <span className="text-white font-bold">{selectedReceipt.bank}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-500">Referencia:</span> <span className="text-white font-mono text-lg bg-white/5 px-2 rounded">{selectedReceipt.reference}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-500">Fecha:</span> <span className="text-white">{new Date(selectedReceipt.date).toLocaleString()}</span></p>
                                    <div className="border-t border-white/10 my-2 pt-2">
                                         <p className="flex justify-between"><span className="text-gray-500">Monto USD:</span> <span className="text-green-400 font-bold">${selectedReceipt.amountUsd}</span></p>
                                         <p className="flex justify-between"><span className="text-gray-500">Monto Bs:</span> <span className="text-white font-bold">Bs. {selectedReceipt.amountBs.toLocaleString()}</span></p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-center pt-4">
                                <a 
                                    href={`https://wa.me/${selectedReceipt.clientPhone.replace(/\D/g,'')}?text=Hola ${selectedReceipt.clientName}, hemos verificado tu pago Ref: ${selectedReceipt.reference}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full bg-green-600 hover:bg-green-500 text-white py-3 rounded-xl font-bold text-sm uppercase flex items-center justify-center gap-2 shadow-lg shadow-green-900/20 transition-all"
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                                    Contactar Cliente
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default AdminPanel;
