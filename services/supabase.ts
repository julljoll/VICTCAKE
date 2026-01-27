
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Support VITE env vars if available, otherwise use provided defaults
const DEFAULT_URL = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://uqjjfpdabjoesfynhyyy.supabase.co';
const DEFAULT_KEY = (import.meta as any).env?.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || 'sb_publishable_CpT3M8wgte989Z7lB3q3Bw_DYVWPYdu';

let supabaseInstance: SupabaseClient | null = null;
let currentCreds = { url: '', key: '' };

const getCreds = () => ({
    url: localStorage.getItem('appstore_supabase_url') || DEFAULT_URL,
    key: localStorage.getItem('appstore_supabase_key') || DEFAULT_KEY
});

// SQL Schema for the user to run in Supabase Editor
const SETUP_SQL = `
-- ==========================================
-- 1. TABLAS (Estructura de Datos)
-- ==========================================

-- Tabla: Productos
CREATE TABLE IF NOT EXISTS products (
  id bigint PRIMARY KEY,
  name text NOT NULL,
  price numeric NOT NULL,
  stock integer NOT NULL DEFAULT 0,
  image text,
  features text[]
);

-- Tabla: Ordenes
CREATE TABLE IF NOT EXISTS orders (
  id bigint PRIMARY KEY,
  date text,
  status text DEFAULT 'pending',
  product_name text,
  amount_usd numeric,
  amount_bs numeric,
  client_name text,
  client_id text,
  client_phone text,
  client_email text,
  bank text,
  reference text,
  receipt_name text,
  receipt_image text
);

-- ⚠️ IMPORTANTE: Parche para tablas existentes (Si la tabla ya existía sin estas columnas)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS receipt_name text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS receipt_image text;


-- ==========================================
-- 2. ALMACENAMIENTO (Imágenes)
-- ==========================================

-- Crear Bucket 'img_capture' (Público para facilitar lectura)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('img_capture', 'img_capture', true)
ON CONFLICT (id) DO NOTHING;


-- ==========================================
-- 3. SEGURIDAD (Row Level Security - RLS)
-- ==========================================

-- Habilitar RLS en tablas
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Politicas: Productos
DROP POLICY IF EXISTS "Public Read Products" ON products;
CREATE POLICY "Public Read Products" ON products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin All Products" ON products;
CREATE POLICY "Admin All Products" ON products FOR ALL USING (auth.role() = 'authenticated');

-- Politicas: Ordenes
DROP POLICY IF EXISTS "Public Create Orders" ON orders;
CREATE POLICY "Public Create Orders" ON orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin All Orders" ON orders;
CREATE POLICY "Admin All Orders" ON orders FOR ALL USING (auth.role() = 'authenticated');

-- Politicas: Storage (Bucket img_capture)
-- Permitir SUBIDA a cualquiera (Público)
DROP POLICY IF EXISTS "Public Upload Images" ON storage.objects;
CREATE POLICY "Public Upload Images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'img_capture');

-- Permitir LECTURA a cualquiera (Público)
DROP POLICY IF EXISTS "Public Select Images" ON storage.objects;
CREATE POLICY "Public Select Images" ON storage.objects FOR SELECT USING (bucket_id = 'img_capture');
`;

export const supabaseService = {
  getSetupSQL: () => SETUP_SQL,

  // Expose current config (defaults or localStorage) so AdminPanel can show it
  getConfig: () => getCreds(),

  isConfigured: () => {
    const { url, key } = getCreds();
    return !!(url && key);
  },

  getClient: () => {
    const { url, key } = getCreds();
    if (!url || !key) return null;

    // Singleton optimization: reuse client if credentials match
    if (supabaseInstance && url === currentCreds.url && key === currentCreds.key) {
        return supabaseInstance;
    }

    currentCreds = { url, key };
    supabaseInstance = createClient(url, key);
    return supabaseInstance;
  },

  // Auth Methods
  login: async (email: string, password: string) => {
    const client = supabaseService.getClient();
    if (!client) throw new Error("Supabase no está configurado. Ingresa URL y Key.");
    
    const { data, error } = await client.auth.signInWithPassword({
        email,
        password
    });

    if (error) throw error;
    return data;
  },

  logout: async () => {
    const client = supabaseService.getClient();
    if (client) await client.auth.signOut();
  },

  // Storage Methods (Images)
  uploadReceipt: async (file: File, fileName: string) => {
    const client = supabaseService.getClient();
    if (!client) return null;

    // Upload file to 'img_capture' bucket
    const { data, error } = await client
      .storage
      .from('img_capture')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
        console.error("Upload Error:", error);
        throw error;
    }

    // Get Public URL
    const { data: publicUrlData } = client
      .storage
      .from('img_capture')
      .getPublicUrl(fileName);

    return publicUrlData.publicUrl;
  },

  // Fetch Products
  getProducts: async () => {
    const client = supabaseService.getClient();
    if (!client) return null;

    const { data, error } = await client
      .from('products')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.error("Supabase Error:", error);
      throw error;
    }
    return data;
  },

  // Save Products (Upsert)
  saveProducts: async (products: any[]) => {
    const client = supabaseService.getClient();
    if (!client) return;
    
    const { error } = await client
      .from('products')
      .upsert(products.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        stock: p.stock,
        image: p.image,
        features: p.features
      })));

    if (error) {
      console.error("Supabase Save Error:", error);
      throw error;
    }
  },

  // Delete Product
  deleteProduct: async (id: number) => {
    const client = supabaseService.getClient();
    if (!client) return;

    const { error } = await client
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
        console.error("Supabase Delete Product Error:", error);
        throw error;
    }
  },

  // Update Stock
  updateStock: async (id: number, newStock: number) => {
    const client = supabaseService.getClient();
    if (!client) return;

    const { error } = await client
      .from('products')
      .update({ stock: newStock })
      .eq('id', id);
      
    if (error) {
        console.error("Update Stock Error", error);
        throw error;
    }
  },

  // Get Orders
  getOrders: async () => {
    const client = supabaseService.getClient();
    if (!client) return null;

    const { data, error } = await client
      .from('orders')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
        console.error("Get Orders Error", error);
        throw error;
    }
    return data;
  },

  // Create Order
  createOrder: async (order: any) => {
    const client = supabaseService.getClient();
    if (!client) return;

    const { error } = await client
      .from('orders')
      .insert({
        id: order.id,
        date: order.date,
        status: order.status,
        product_name: order.productName,
        amount_usd: order.amountUsd,
        amount_bs: order.amountBs,
        client_name: order.clientName,
        client_id: order.clientId,
        client_phone: order.clientPhone,
        client_email: order.clientEmail,
        bank: order.bank,
        reference: order.reference,
        receipt_name: order.receiptName,
        receipt_image: order.receiptImage
      });
    
    if (error) {
        console.error("Create Order Error", error);
        throw error;
    }
  },

  // Update Order Status
  updateOrderStatus: async (id: number, status: string) => {
    const client = supabaseService.getClient();
    if (!client) return;

    const { error } = await client
      .from('orders')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
  },

  // Delete Order
  deleteOrder: async (id: number) => {
    const client = supabaseService.getClient();
    if (!client) return;

    const { error } = await client
      .from('orders')
      .delete()
      .eq('id', id);
      
    if (error) {
        console.error("Supabase Delete Order Error:", error);
        throw error;
    }
  }
};
