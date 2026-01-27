
import React, { useState, useEffect } from 'react';
import { VENEZUELAN_BANKS, VENEZUELA_PHONE_PREFIXES, ID_TYPES, DEFAULT_BANK_DETAILS } from '../constants';
import { supabaseService } from '../services/supabase';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

interface MobilePaymentProps {
  selectedProduct?: {
    id: number;
    name: string;
    price: number;
    image: string;
  };
  exchangeRate: number;
  onRegisterPurchase?: (data: any) => Promise<void> | void;
}

const MobilePayment: React.FC<MobilePaymentProps> = ({ selectedProduct, exchangeRate, onRegisterPurchase }) => {
  const [formData, setFormData] = useState({
    receipt: null as File | null,
    fullname: '',
    idType: 'V',
    idNumber: '',
    countryCode: '0412',
    phone: '',
    email: '',
    amount: '', 
    bank: '',
    reference: '',
  });

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (selectedProduct) {
        setFormData(prev => ({ ...prev, amount: selectedProduct.price.toFixed(2) }));
    }
  }, [selectedProduct]);

  const amountUSD = parseFloat(formData.amount) || 0;
  const totalBs = amountUSD * exchangeRate;

  // Helper to convert file to Base64 (Fallback)
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          if (file.size > MAX_FILE_SIZE) {
              setFormError('⚠️ La imagen es muy pesada (Max 5MB).');
              return;
          }
          setFormData({...formData, receipt: file});
          setFormError('');
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.receipt) {
        setFormError('⚠️ Adjunta el capture del pago.');
        return;
    }
    if (!formData.fullname || !formData.idNumber || !formData.phone || !formData.reference) {
        setFormError('⚠️ Faltan datos obligatorios.');
        return;
    }

    setLoading(true);
    setStatusMsg('Subiendo imagen...');

    try {
        // 1. Rename logic
        const originalName = formData.receipt.name;
        const extension = originalName.split('.').pop();
        const fullPhone = `${formData.countryCode}${formData.phone}`; 
        const timestamp = Date.now();
        const newFileName = `${fullPhone}_${formData.idNumber}_${timestamp}.${extension}`;
        
        let receiptImageUrl = '';

        // 2. Upload Strategy
        if (supabaseService.isConfigured()) {
            try {
                // Upload to Supabase Storage
                receiptImageUrl = await supabaseService.uploadReceipt(formData.receipt, newFileName) || '';
            } catch (err) {
                console.error("Storage upload failed, fallback to base64", err);
                receiptImageUrl = await convertFileToBase64(formData.receipt);
            }
        } else {
            // Local fallback
            console.warn("Supabase not configured. Using Base64");
            receiptImageUrl = await convertFileToBase64(formData.receipt);
        }

        setStatusMsg('Guardando orden...');

        // 3. Register Order
        if (onRegisterPurchase) {
            await onRegisterPurchase({
                productName: selectedProduct?.name || 'Varios',
                amountUsd: amountUSD,
                amountBs: totalBs,
                clientName: formData.fullname,
                clientId: `${formData.idType}-${formData.idNumber}`,
                clientPhone: `${formData.countryCode} ${formData.phone}`,
                clientEmail: formData.email,
                bank: formData.bank,
                reference: formData.reference,
                receiptName: newFileName, 
                receiptImage: receiptImageUrl 
            });
        }

        // 4. WhatsApp Message
        const rawReceiverPhone = DEFAULT_BANK_DETAILS.phone.replace(/\D/g, ''); 
        const targetPhone = rawReceiverPhone.startsWith('0') ? '58' + rawReceiverPhone.substring(1) : rawReceiverPhone;
        
        const isUrl = receiptImageUrl.startsWith('http');
        const attachmentText = isUrl 
            ? `📷 *Ver Comprobante:* ${receiptImageUrl}` 
            : `📷 _(Comprobante adjunto manualmente)_`;

        const message = `*🧾 NUEVO PEDIDO - VICTCAKE*\n\n` +
                        `*Cliente:* ${formData.fullname}\n` +
                        `*Producto:* ${selectedProduct?.name || 'Varios'}\n` +
                        `*Monto:* $${amountUSD} (Bs.${totalBs.toFixed(2)})\n` +
                        `*Ref:* ${formData.reference}\n` +
                        `*Banco:* ${formData.bank}\n\n` +
                        `${attachmentText}`;
        
        window.open(`https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`, '_blank');
        
        setLoading(false);
        setSuccess(true);
    } catch (error: any) {
        console.error("Error processing order", error);
        setFormError(error.message || 'Error procesando la orden. Intenta de nuevo.');
        setLoading(false);
    }
  };

  const copyToClipboard = () => {
    const text = `${DEFAULT_BANK_DETAILS.code}\n${DEFAULT_BANK_DETAILS.id}\n${DEFAULT_BANK_DETAILS.phone}\n${totalBs.toFixed(2)}`;
    navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    });
  };

  if (success) {
    return (
        <section id="payment" className="py-24 px-4 flex items-center justify-center min-h-[50vh]">
            <div className="text-center max-w-md w-full bg-white dark:bg-background-dark p-8 rounded-2xl shadow-xl border border-stone-100 dark:border-white/10">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="material-symbols-outlined text-4xl">check</span>
                </div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">¡Pedido Recibido!</h2>
                <p className="text-slate-500 mb-8">Gracias por tu compra. Se ha abierto WhatsApp con los detalles para confirmar.</p>
                <button onClick={() => setSuccess(false)} className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-bold uppercase transition-all shadow-lg shadow-primary/20">
                    Nuevo Pedido
                </button>
            </div>
        </section>
    );
  }

  return (
    <section className="px-4 sm:px-6 lg:px-8 mt-16 mb-24" id="payment">
        <div className="bg-soft-cream dark:bg-slate-800 border border-accent-gold/20 dark:border-slate-700 rounded-3xl p-8 md:p-12 relative overflow-hidden">
            
            {/* Background decoration */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent-gold/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl"></div>
            
            <div className="relative z-10 flex flex-col lg:flex-row gap-12">
                
                {/* LEFT: Info & Bank Data */}
                <div className="flex-1">
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-3">Realiza tu Pago</h2>
                    <p className="text-slate-600 dark:text-slate-300 mb-6">
                        Aceptamos transferencias inmediatas a través de Pago Móvil. Completa el formulario a la derecha para confirmar tu pedido.
                    </p>
                    
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 rounded-full shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 border border-stone-200 dark:border-slate-700 mb-8">
                        <span className="material-symbols-outlined text-primary text-lg">verified_user</span>
                        Compra 100% Segura
                    </div>

                    {/* Selected Product Summary */}
                    {selectedProduct && (
                        <div className="mb-8 p-4 bg-white/50 dark:bg-black/20 rounded-xl border border-stone-200 dark:border-white/10 flex items-center gap-4">
                            <img src={selectedProduct.image} alt={selectedProduct.name} className="w-16 h-16 rounded-lg object-cover" />
                            <div>
                                <p className="text-xs text-primary font-bold uppercase">Tu selección</p>
                                <p className="font-bold text-slate-900 dark:text-white">{selectedProduct.name}</p>
                                <p className="text-slate-500 text-sm">Total: <span className="font-bold text-slate-800 dark:text-slate-200">${selectedProduct.price}</span></p>
                            </div>
                        </div>
                    )}

                    {/* Bank Card */}
                    <div className="bg-white dark:bg-slate-900 shadow-xl shadow-stone-200/50 dark:shadow-black/20 rounded-2xl p-6 border-l-4 border-primary relative max-w-md">
                        <div className="flex justify-between items-center mb-4 border-b border-stone-100 dark:border-slate-800 pb-2">
                             <h3 className="text-lg font-bold text-slate-900 dark:text-white">Datos de Pago Móvil</h3>
                             <button onClick={copyToClipboard} className="text-xs text-primary font-bold hover:underline">{copied ? 'COPIADO' : 'COPIAR TODO'}</button>
                        </div>
                       
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-sm text-slate-500 dark:text-slate-400">Banco:</span>
                                <span className="text-base font-semibold text-slate-900 dark:text-white">{DEFAULT_BANK_DETAILS.bank} ({DEFAULT_BANK_DETAILS.code})</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-sm text-slate-500 dark:text-slate-400">RIF / C.I.:</span>
                                <span className="text-base font-semibold text-slate-900 dark:text-white select-all">{DEFAULT_BANK_DETAILS.id}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-sm text-slate-500 dark:text-slate-400">Teléfono:</span>
                                <span className="text-base font-semibold text-slate-900 dark:text-white select-all">{DEFAULT_BANK_DETAILS.phone}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4 pt-2 border-t border-dashed border-stone-200 dark:border-white/10">
                                <span className="text-sm text-slate-500 dark:text-slate-400">Monto Bs:</span>
                                <span className="text-xl font-bold text-primary select-all">Bs. {totalBs.toLocaleString('es-VE', {minimumFractionDigits: 2})}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: Form */}
                <div className="flex-1 max-w-lg mx-auto lg:max-w-none w-full">
                    <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl shadow-sm border border-stone-100 dark:border-slate-700">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Reportar Pago</h3>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <input required type="text" placeholder="Nombre Completo" className="w-full bg-background-light dark:bg-black/50 border border-stone-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                        value={formData.fullname} onChange={e => setFormData({...formData, fullname: e.target.value})} />
                                </div>
                                <div className="flex">
                                    <select className="bg-background-light dark:bg-black/50 border border-stone-200 dark:border-slate-700 rounded-l-lg px-2 text-slate-900 dark:text-white outline-none text-sm" value={formData.idType} onChange={e => setFormData({...formData, idType: e.target.value})}>
                                        {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                    <input required type="tel" placeholder="Cédula" className="w-full bg-background-light dark:bg-black/50 border-y border-r border-stone-200 dark:border-slate-700 rounded-r-lg px-4 py-3 text-slate-900 dark:text-white focus:border-primary outline-none"
                                        value={formData.idNumber} onChange={e => setFormData({...formData, idNumber: e.target.value.replace(/\D/g, '')})} />
                                </div>
                                <div className="flex">
                                    <select className="bg-background-light dark:bg-black/50 border border-stone-200 dark:border-slate-700 rounded-l-lg px-2 text-slate-900 dark:text-white outline-none text-sm" value={formData.countryCode} onChange={e => setFormData({...formData, countryCode: e.target.value})}>
                                        {VENEZUELA_PHONE_PREFIXES.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                    <input required type="tel" placeholder="Teléfono" className="w-full bg-background-light dark:bg-black/50 border-y border-r border-stone-200 dark:border-slate-700 rounded-r-lg px-4 py-3 text-slate-900 dark:text-white focus:border-primary outline-none"
                                        value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g, '')})} />
                                </div>
                                <div className="md:col-span-2">
                                    <input required type="email" placeholder="Correo Electrónico" className="w-full bg-background-light dark:bg-black/50 border border-stone-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:border-primary outline-none"
                                        onChange={e => setFormData({...formData, email: e.target.value})} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <select required className="col-span-2 bg-background-light dark:bg-black/50 border border-stone-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:border-primary outline-none"
                                    onChange={e => setFormData({...formData, bank: e.target.value})}>
                                    <option value="">Banco Emisor</option>
                                    {VENEZUELAN_BANKS.map(b => <option key={b.code} value={b.name}>{b.name}</option>)}
                                </select>
                                <input required type="tel" maxLength={8} placeholder="Últimos 6 dígitos Ref." className="col-span-2 bg-background-light dark:bg-black/50 border border-stone-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:border-primary outline-none font-mono tracking-widest text-center"
                                    value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value.replace(/\D/g, '')})} />
                            </div>

                            <div className="relative group pt-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Adjuntar Comprobante</label>
                                <div className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-all ${formData.receipt ? 'border-green-500 bg-green-50' : 'border-stone-300 hover:border-primary'}`}>
                                    <input required type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                    <div className="space-y-1">
                                        <div className={`mx-auto w-8 h-8 rounded-full flex items-center justify-center ${formData.receipt ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                                            <span className="material-symbols-outlined text-sm">{formData.receipt ? 'check' : 'cloud_upload'}</span>
                                        </div>
                                        <p className="text-xs text-slate-600 font-medium truncate px-4">{formData.receipt ? formData.receipt.name : 'Toca para subir imagen'}</p>
                                    </div>
                                </div>
                            </div>

                            {formError && <p className="text-red-500 text-xs text-center font-bold bg-red-50 p-2 rounded">{formError}</p>}

                            <button disabled={loading} type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-lg transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                                {loading && <span className="animate-spin material-symbols-outlined text-sm">progress_activity</span>}
                                {loading ? statusMsg : 'Confirmar Pedido'}
                            </button>
                        </form>
                    </div>
                </div>

            </div>
        </div>
    </section>
  );
};

export default MobilePayment;
