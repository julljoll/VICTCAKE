
import React from 'react';

interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    image: string;
    features: string[];
}

interface StoreProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  exchangeRate: number;
}

const Store: React.FC<StoreProps> = ({ products, onSelectProduct, exchangeRate }) => {
  const handleBuyClick = (product: Product) => {
    if (product.stock > 0) {
        onSelectProduct(product);
        document.getElementById('payment')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="px-4 sm:px-6 lg:px-8 mt-12" id="catalog">
        <div className="flex flex-col mb-8 items-center text-center">
            <span className="text-primary font-semibold text-sm tracking-widest uppercase mb-2">Nuestra Selección</span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Pasteles Artesanales</h2>
            <div className="h-1 w-16 bg-gradient-to-r from-primary/40 to-primary rounded-full"></div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => {
                const isOutOfStock = product.stock <= 0;
                
                return (
                    <article key={product.id} className="flex flex-col bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden border border-stone-100 dark:border-slate-700">
                        <div className="aspect-square w-full bg-stone-100 relative group overflow-hidden">
                            <div 
                                className={`absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110 ${isOutOfStock ? 'grayscale' : ''}`} 
                                style={{ backgroundImage: `url('${product.image}')` }}
                            ></div>
                            <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-800 dark:text-slate-200 shadow-sm">
                                ${product.price}
                            </div>
                            {isOutOfStock && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                    <span className="text-white font-bold uppercase tracking-widest border-2 border-white px-4 py-1">Agotado</span>
                                </div>
                            )}
                        </div>
                        
                        <div className="p-5 flex flex-col flex-1">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{product.name}</h3>
                            </div>
                            
                            {/* Short description based on features */}
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 flex-1">
                                {product.features.join('. ')}.
                            </p>
                            
                            <button 
                                onClick={() => handleBuyClick(product)}
                                disabled={isOutOfStock}
                                className={`w-full mt-auto font-bold py-2.5 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group ${
                                    isOutOfStock 
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                    : 'bg-primary-light text-primary hover:bg-primary hover:text-white'
                                }`}
                            >
                                <span>{isOutOfStock ? 'Sin Stock' : 'Comprar'}</span>
                                {!isOutOfStock && (
                                    <span className="material-symbols-outlined text-lg transition-transform group-hover:translate-x-1">arrow_forward</span>
                                )}
                            </button>
                        </div>
                    </article>
                );
            })}
        </div>
    </section>
  );
};

export default Store;
