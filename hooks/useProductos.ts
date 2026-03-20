import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../constants/lib/supabase';
import { useAuth } from '../context/AuthContext';

export interface Producto {
  id: string;
  nombre: string;
  precio: number;
  cantidad: number;
  categoria: string;
  user_id: string;
  created_at: string;
}

export interface ProductoInput {
  nombre: string;
  precio: number;
  cantidad: number;
  categoria: string;
}

export function useProductos() {
  const { user } = useAuth();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProductos = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) setError('Error al cargar: ' + error.message);
    else setProductos(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchProductos(); }, [fetchProductos]);

  const crearProducto = async (input: ProductoInput) => {
    if (!user) return { error: 'No autenticado' };
    const { error } = await supabase.from('productos').insert({ ...input, user_id: user.id });
    if (error) return { error: error.message };
    await fetchProductos();
    return { error: null };
  };

  const actualizarProducto = async (id: string, input: ProductoInput) => {
    if (!user) return { error: 'No autenticado' };
    const { error } = await supabase.from('productos').update(input).eq('id', id).eq('user_id', user.id);
    if (error) return { error: error.message };
    await fetchProductos();
    return { error: null };
  };

  const eliminarProducto = async (id: string) => {
    if (!user) return { error: 'No autenticado' };
    const { error } = await supabase.from('productos').delete().eq('id', id).eq('user_id', user.id);
    if (error) return { error: error.message };
    await fetchProductos();
    return { error: null };
  };

  return {
    productos,
    productosBajoStock: productos.filter(p => p.cantidad <= 5),
    loading,
    error,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    refrescar: fetchProductos,
  };
}