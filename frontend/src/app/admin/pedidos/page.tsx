'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCOP } from '@/lib/utils';

async function fetchPedidos(page: number, search: string) {
  const params = new URLSearchParams({ page: String(page), limit: '20' });
  if (search) params.set('search', search);
  const res = await api.get(`/orders?${params}`).catch(() => ({ data: { data: [], meta: { total: 0, totalPages: 1 } } }));
  return res.data;
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  PROCESSING: 'En proceso',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};

const STATUS_COLOR: Record<string, string> = {
  PENDING: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  CONFIRMED: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  PROCESSING: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  SHIPPED: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  DELIVERED: 'text-green-400 bg-green-400/10 border-green-400/20',
  CANCELLED: 'text-red-400 bg-red-400/10 border-red-400/20',
};

export default function PedidosAdminPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'ADMIN') { router.push('/'); }
  }, [isAuthenticated, user, router]);

  const handleSearch = (val: string) => {
    setSearch(val);
    clearTimeout((window as any).__orderSearchTimer);
    (window as any).__orderSearchTimer = setTimeout(() => { setDebouncedSearch(val); setPage(1); }, 400);
  };

  const { data, isLoading } = useQuery({
    queryKey: ['admin-pedidos', page, debouncedSearch],
    queryFn: () => fetchPedidos(page, debouncedSearch),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const pedidos = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm mb-8"
        >
          <ArrowLeft size={16} /> Panel de administración
        </Link>

        <div className="flex items-center justify-between mb-8">
          <h1
            className="text-3xl font-bold text-gray-900 dark:text-white"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Pedidos
          </h1>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" />
            <input
              type="text"
              placeholder="Buscar pedido…"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-9 pr-4 py-2.5 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 text-sm focus:outline-none focus:border-[#d4751a]/60 transition-colors w-52"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : pedidos.length === 0 ? (
            <div className="p-12 text-center">
              <span className="text-4xl mb-3 block">📦</span>
              <p className="text-gray-500 dark:text-white/40">No hay pedidos aún.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-white/5">
              {/* Header */}
              <div className="grid grid-cols-5 px-6 py-3 text-gray-400 dark:text-white/30 text-xs font-semibold uppercase tracking-wider">
                <span className="col-span-2">Cliente</span>
                <span>Total</span>
                <span>Estado</span>
                <span>Fecha</span>
              </div>
              {pedidos.map((order: any) => (
                <div key={order.id} className="grid grid-cols-5 px-6 py-4 items-center hover:bg-white/2 transition-colors">
                  <div className="col-span-2">
                    <p className="text-gray-900 dark:text-white text-sm font-medium">
                      {order.user?.firstName} {order.user?.lastName}
                    </p>
                    <p className="text-gray-400 dark:text-white/30 text-xs font-mono">#{order.id.slice(0, 8)}</p>
                  </div>
                  <p className="text-[#d4751a] text-sm font-bold">{formatCOP(order.total)}</p>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border w-fit ${STATUS_COLOR[order.status] ?? 'text-gray-500 dark:text-white/50 bg-white/5 border-gray-200 dark:border-white/10'}`}
                  >
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                  <p className="text-gray-500 dark:text-white/40 text-xs">
                    {new Date(order.createdAt).toLocaleDateString('es-CO')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-600 dark:text-white/60 text-sm disabled:opacity-40 hover:border-[#d4751a]/40 transition-colors"
            >
              Anterior
            </button>
            <span className="px-4 py-2 text-gray-500 dark:text-white/40 text-sm">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-600 dark:text-white/60 text-sm disabled:opacity-40 hover:border-[#d4751a]/40 transition-colors"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
