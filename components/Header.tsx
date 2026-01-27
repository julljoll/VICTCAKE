
import React, { useState } from 'react';
import { NAV_LINKS } from '../constants';

interface HeaderProps {
  currentView: 'main' | 'admin';
  onNavigate: (view: 'main' | 'admin') => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === '#') {
       window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        const element = document.querySelector(href);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200/50 dark:border-white/10 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3 transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand */}
        <button onClick={() => onNavigate('main')} className="flex items-center gap-3 group">
          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <span className="material-symbols-outlined">cake</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Victcake</h1>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {currentView === 'main' && NAV_LINKS.map((link) => (
            <a 
                key={link.label} 
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-sm font-medium hover:text-primary transition-colors text-slate-600 dark:text-slate-300"
            >
                {link.label}
            </a>
          ))}
          {/* Removed redundant small link since we have a big button now, 
              but keeping logic consistent if you want to keep nav clean */}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
            {/* Mobile Menu Toggle */}
            <button className="md:hidden p-2 text-slate-600 dark:text-slate-300" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                 <span className="material-symbols-outlined">{isMenuOpen ? 'close' : 'menu'}</span>
            </button>
            
            {/* Panel de Control Button (Replaces Catalog Button) */}
            <button 
                onClick={() => onNavigate(currentView === 'main' ? 'admin' : 'main')}
                className="hidden md:flex items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
            >
                <span className="material-symbols-outlined text-[18px] mr-2">
                    {currentView === 'main' ? 'settings' : 'storefront'}
                </span>
                {currentView === 'main' ? 'Panel de Control' : 'Ver Tienda'}
            </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-background-light dark:bg-background-dark border-b border-stone-200 dark:border-white/10 py-4 px-6 flex flex-col gap-4 shadow-xl">
               {currentView === 'main' && NAV_LINKS.map((link) => (
                <a 
                    key={link.label} 
                    href={link.href} 
                    onClick={(e) => handleNavClick(e, link.href)} 
                    className="text-lg font-medium text-slate-800 dark:text-white"
                >
                  {link.label}
                </a>
              ))}
              <div className="h-px bg-stone-200 dark:bg-white/10 my-2"></div>
              <button onClick={() => { onNavigate(currentView === 'main' ? 'admin' : 'main'); setIsMenuOpen(false); }} className="text-left text-primary font-bold uppercase text-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">{currentView === 'main' ? 'settings' : 'storefront'}</span>
                {currentView === 'main' ? 'Panel de Control' : 'Ver Tienda'}
              </button>
          </div>
      )}
    </header>
  );
};

export default Header;
