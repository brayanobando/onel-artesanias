'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCOP } from '@/lib/utils';

const STATUS_LABEL: Record<string, string> = {
  PENDIENTE: 'Pendiente', CONFIRMADO: 'Confirmado', PREPARANDO: 'Preparando',
  ENVIADO: 'Enviado', ENTREGADO: 'Entregado', CANCELADO: 'Cancelado',
};
const STATUS_COLOR: Record<string, string> = {
  PENDIENTE: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  CONFIRMADO: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  PREPARANDO: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  ENVIADO: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  ENTREGADO: 'text-green-400 bg-green-400/10 border-green-400/20',
  CANCELADO: 'text-red-400 bg-red-400/10 border-red-400/20',
};

export default function ArtesanoPedidosPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'ARTESANO' && user?.role !== 'ADMIN') router.push('/');
  }, [isAuthenticated, user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['artesano-pedidos', statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter) params.set('status', statusFilter);
      return api.get(`/orders?${params}`).then((r) => r.data);
    },
    enabled: isAuthenticated,
  });

  const pedidos = data?.data ?? [];

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/artesano/dashboard" className="text-gray-400 dark:text-white/30 text-xs hover:text-[#d4751a] transition-colors mb-1 inline-block">← Dashboard</Link>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: "'Playfair Display', serif" }}>Mis pedidos</h1>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#d4751a]/60">
            <option value="">Todos los estados</option>
            {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />)}</div>
          ) : pedidos.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-4xl mb-3 block">📦</span>
              <p className="text-gray-500 dark:text-white/40">No hay pedidos con este filtro.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-white/5">
              <div className="grid grid-cols-6 px-6 py-3 text-gray-400 dark:text-white/30 text-xs font-semibold uppercase tracking-wider">
                <span className="col-span-2">Pedido / Cliente</span>
                <span>Producto</span>
                <span>Total</span>
                <span>Estado</span>
                <span />
              </div>
              {pedidos.map((o: any) => (
                <div key={o.id} className="grid grid-cols-6 px-6 py-4 items-center hover:bg-white/2 transition-colors">
                  <div className="col-span-2">
                    <p className="text-gray-900 dark:text-white text-sm font-mono">#{o.orderNumber}</p>
                    <p className="text-gray-500 dark:text-white/40 text-xs">{o.user?.firstName} {o.user?.lastName}</p>
                    <p className="text-gray-300 dark:text-white/25 text-xs">{new Date(o.createdAt).toLocaleDateString('es-CO')}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-white/60 text-xs">{o.items?.length ?? 0} ítem(s)</p>
                    <p className="text-gray-400 dark:text-white/30 text-xs truncate max-w-[120px]">{o.items?.[0]?.product?.name}</p>
                  </div>
                  <span className="text-[#d4751a] text-sm font-bold">{formatCOP(o.total)}</span>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border w-fit ${STATUS_COLOR[o.status] ?? 'text-gray-500 dark:text-white/40 bg-white/5 border-gray-200 dark:border-white/10'}`}>
                    {STATUS_LABEL[o.status] ?? o.status}
                  </span>
                  <Link href={`/artesano/pedidos/${o.id}`} className="flex items-center justify-end gap-1 text-[#d4751a] text-xs hover:underline">
                    Ver <ArrowRight size={12} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
