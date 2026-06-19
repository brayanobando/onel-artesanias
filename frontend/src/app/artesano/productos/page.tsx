'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCOP } from '@/lib/utils';
import toast from 'react-hot-toast';

async function fetchMisProductos(artesanoId: string) {
  const res = await api.get(`/products?artesanoId=${artesanoId}&limit=100`);
  return res.data;
}

export default function ArtesanoProductosPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'ARTESANO' && user?.role !== 'ADMIN') router.push('/');
  }, [isAuthenticated, user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['mis-productos', user?.id],
    queryFn: () => fetchMisProductos(user!.id),
    enabled: !!user,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/products/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mis-productos'] });
      toast.success('Producto actualizado');
    },
    onError: () => toast.error('Error al actualizar el producto'),
  });

  const productos = data?.data ?? [];
  const agotados = productos.filter((p: any) => p.stock === 0).length;
  const bajoStock = productos.filter((p: any) => p.stock > 0 && p.stock <= 3).length;

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/artesano/dashboard" className="text-gray-400 dark:text-white/30 text-xs hover:text-[#d4751a] transition-colors mb-1 inline-block">← Dashboard</Link>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: "'Playfair Display', serif" }}>Mi inventario</h1>
          </div>
          <Link href="/artesano/productos/nuevo" className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity text-sm">
            <Plus size={16} /> Nuevo producto
          </Link>
        </div>

        {/* Alertas */}
        {(agotados > 0 || bajoStock > 0) && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-center gap-3">
            <AlertTriangle size={18} className="text-yellow-400 shrink-0" />
            <p className="text-yellow-300 text-sm">
              {agotados > 0 && `${agotados} agotado(s). `}
              {bajoStock > 0 && `${bajoStock} con stock bajo (≤3).`}
            </p>
          </div>
        )}

        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />)}
            </div>
          ) : productos.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-4xl mb-3 block">🧺</span>
              <p className="text-gray-500 dark:text-white/40 mb-4">Aún no tienes productos publicados.</p>
              <Link href="/artesano/productos/nuevo" className="text-[#d4751a] hover:underline text-sm">+ Crear primer producto</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-12 px-6 py-3 text-gray-400 dark:text-white/30 text-xs font-semibold uppercase tracking-wider border-b border-gray-100 dark:border-white/5">
                <span className="col-span-5">Producto</span>
                <span className="col-span-2 text-center">Precio</span>
                <span className="col-span-2 text-center">Stock</span>
                <span className="col-span-1 text-center">Estado</span>
                <span className="col-span-2 text-center">Acciones</span>
              </div>
              <div className="divide-y divide-gray-100 dark:divide-white/5">
                {productos.map((p: any) => {
                  const stockColor = p.stock === 0 ? 'text-red-400 bg-red-400/10' : p.stock <= 3 ? 'text-yellow-400 bg-yellow-400/10' : 'text-green-400 bg-green-400/10';
                  const stockLabel = p.stock === 0 ? 'Agotado' : p.stock <= 3 ? 'Bajo' : 'OK';
                  return (
                    <div key={p.id} className="grid grid-cols-12 px-6 py-4 items-center hover:bg-white/2 transition-colors">
                      <div className="col-span-5 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/5 shrink-0">
                          {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-gray-900 dark:text-white text-sm font-medium truncate">{p.name}</p>
                          <p className="text-gray-400 dark:text-white/30 text-xs truncate">{p.category?.name}</p>
                        </div>
                      </div>
                      <div className="col-span-2 text-center">
                        <span className="text-[#d4751a] text-sm font-bold">{formatCOP(p.price)}</span>
                      </div>
                      <div className="col-span-2 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${stockColor}`}>
                          {p.stock} — {stockLabel}
                        </span>
                      </div>
                      <div className="col-span-1 text-center">
                        <span className={`inline-block w-2 h-2 rounded-full ${p.isActive ? 'bg-green-400' : 'bg-white/20'}`} title={p.isActive ? 'Activo' : 'Inactivo'} />
                      </div>
                      <div className="col-span-2 flex items-center justify-center gap-3">
                        <Link href={`/artesano/productos/${p.slug}/editar`} className="text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors" title="Editar">
                          <Edit size={15} />
                        </Link>
                        <button
                          onClick={() => toggleMutation.mutate({ id: p.id, isActive: !p.isActive })}
                          className="text-gray-500 dark:text-white/40 hover:text-gray-900 dark:text-white transition-colors"
                          title={p.isActive ? 'Desactivar' : 'Activar'}
                        >
                          {p.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
