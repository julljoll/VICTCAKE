
import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabase';
import CloseIcon from './icons/CloseIcon';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Config states (for first time setup)
  const [sbUrl, setSbUrl] = useState('');
  const [sbKey, setSbKey] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
        const configured = supabaseService.isConfigured();
        setIsConfigured(configured);
        if (!configured) {
            setSbUrl(localStorage.getItem('appstore_supabase_url') || '');
            setSbKey(localStorage.getItem('appstore_supabase_key') || '');
        }

        // Load saved credentials if they exist
        const savedEmail = localStorage.getItem('appstore_saved_email');
        const savedPass = localStorage.getItem('appstore_saved_pass');
        if (savedEmail && savedPass) {
            setEmail(savedEmail);
            setPassword(savedPass);
            setRememberMe(true);
        }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Handle Remember Me Logic
    if (rememberMe) {
        localStorage.setItem('appstore_saved_email', email);
        localStorage.setItem('appstore_saved_pass', password);
    } else {
        localStorage.removeItem('appstore_saved_email');
        localStorage.removeItem('appstore_saved_pass');
    }

    // FALLBACK: Demo Access for testing without Supabase
    if (email === 'admin' && password === 'admin') {
        setTimeout(() => {
            setLoading(false);
            onSuccess();
        }, 500);
        return;
    }

    try {
        // If not configured, save credentials first
        if (!isConfigured) {
            if (!sbUrl || !sbKey) {
                throw new Error("Ingresa la URL y Key de Supabase");
            }
            localStorage.setItem('appstore_supabase_url', sbUrl);
            localStorage.setItem('appstore_supabase_key', sbKey);
        }

        // Attempt login
        await supabaseService.login(email, password);
        
        // If successful
        setLoading(false);
        onSuccess();
    } catch (err: any) {
        console.error(err);
        setLoading(false);
        // Clean up error message
        let msg = err.message;
        if (msg === "Invalid login credentials") {
             msg = "Credenciales inválidas. Intenta con usuario: admin / pass: admin";
        }
        if (msg.includes("Email not confirmed")) msg = "Correo no confirmado";
        setError(msg);
    }
  };

  const handleResetConfig = () => {
      if(confirm("¿Borrar configuración de Supabase del navegador?")) {
          localStorage.removeItem('appstore_supabase_url');
          localStorage.removeItem('appstore_supabase_key');
          setIsConfigured(false);
          setSbUrl('');
          setSbKey('');
      }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
      <div className="bg-brand-surface p-8 rounded-2xl w-full max-w-md border border-brand-border relative shadow-2xl shadow-brand-primary/10">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
            <CloseIcon />
        </button>
        
        <div className="text-center mb-6">
            <div className="inline-block p-3 rounded-full bg-brand-primary/10 mb-3">
                <svg className="w-8 h-8 text-brand-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
            </div>
            <h2 className="font-display text-3xl text-white">Login Supabase</h2>
            <p className="text-xs text-gray-400 mt-1">Acceso Administrativo</p>
        </div>

        {/* If not configured, show API fields */}
        {!isConfigured && (
            <div className="space-y-3 bg-black/40 p-4 rounded-xl border border-dashed border-gray-700 mb-6">
                <p className="text-xs text-yellow-500 font-bold uppercase tracking-wide text-center mb-1">Configuración Requerida</p>
                <div>
                    <label className="text-xs text-gray-500 mb-1 block">Project URL</label>
                    <input 
                        required
                        type="text" 
                        placeholder="https://xyz.supabase.co" 
                        className="w-full bg-black border border-gray-700 p-2 rounded text-xs text-white outline-none focus:border-brand-primary"
                        value={sbUrl}
                        onChange={e => setSbUrl(e.target.value)}
                    />
                </div>
                <div>
                    <label className="text-xs text-gray-500 mb-1 block">Anon Key</label>
                    <input 
                        required
                        type="password" 
                        placeholder="eyJh..." 
                        className="w-full bg-black border border-gray-700 p-2 rounded text-xs text-white outline-none focus:border-brand-primary"
                        value={sbKey}
                        onChange={e => setSbKey(e.target.value)}
                    />
                </div>
            </div>
        )}

        <div className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-3">
                <div className="relative">
                    <input 
                        required
                        type="text" 
                        placeholder="admin@email.com" 
                        className="w-full bg-black border border-gray-700 p-3 rounded-lg text-white outline-none focus:border-brand-primary transition-all focus:ring-1 focus:ring-brand-primary"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                     {/* Hint for demo user */}
                     {email === '' && !isConfigured && !rememberMe && (
                        <div className="absolute right-3 top-3.5 pointer-events-none text-[10px] text-gray-600">
                             (Demo: admin)
                        </div>
                     )}
                </div>
                
                <input 
                    required
                    type="password" 
                    placeholder="Contraseña" 
                    className="w-full bg-black border border-gray-700 p-3 rounded-lg text-white outline-none focus:border-brand-primary transition-all focus:ring-1 focus:ring-brand-primary"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />

                <div className="flex items-center justify-end py-1">
                    <label className="flex items-center cursor-pointer gap-3 group">
                         <span className="text-xs text-gray-400 font-bold uppercase tracking-wider group-hover:text-white transition-colors">Recordar contraseña</span>
                         <div className="relative">
                             <input type="checkbox" className="sr-only" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} />
                             <div className={`block w-10 h-6 rounded-full transition-colors duration-300 ${rememberMe ? 'bg-brand-primary' : 'bg-gray-700'}`}></div>
                             <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 shadow ${rememberMe ? 'translate-x-4' : 'translate-x-0'}`}></div>
                         </div>
                    </label>
                </div>
                
                {error && <p className="text-red-400 text-sm text-center font-bold bg-red-900/20 p-2 rounded animate-pulse">{error}</p>}
                
                <button 
                    disabled={loading}
                    type="submit" 
                    className="w-full bg-brand-primary text-white font-bold py-3 rounded-lg hover:bg-blue-600 transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
                >
                    {loading ? 'Verificando...' : (isConfigured ? 'Ingresar' : 'Conectar e Ingresar')}
                </button>
            </form>
        </div>

        {isConfigured && (
            <button 
                onClick={handleResetConfig}
                className="mt-6 w-full text-xs text-gray-600 hover:text-red-500 transition-colors"
            >
                Resetear credenciales de conexión
            </button>
        )}
      </div>
    </div>
  );
};

export default LoginModal;
