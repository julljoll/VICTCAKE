
import React, { useState, useEffect } from 'react';

const CookieConsent: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('cookie_consent')) {
        setShow(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem('cookie_consent', 'true');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-brand-primary text-white p-4 z-50 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-lg shadow-brand-primary/20">
      <p className="text-sm font-medium">Utilizamos cookies para mejorar tu experiencia. Al continuar navegando aceptas nuestra política.</p>
      <button onClick={accept} className="bg-black text-white px-6 py-2 rounded font-bold hover:bg-gray-900 transition-colors">
        ACEPTAR
      </button>
    </div>
  );
};

export default CookieConsent;
