'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, TrendingUp, ShoppingBag, Users, Package } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCOP } from '@/lib/utils';

async function fetchReportes() {
  const [products, orders, users] = await Promise.all([
    api.get('/products?limit=100').then((r) => r.data),
    api.get('/orders?limit=100').then((r) => r.data).catch(() => ({ data: [], meta: { total: 0 } })),
    api.get('/users?limit=100&role=ARTESANO').then((r) => r.data).catch(() => ({ data: [], meta: { total: 0 } })),
  ]);
  return { products, orders, users };
}

export default function ReportesPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'ADMIN') { router.push('/'); }
  }, [isAuthenticated, user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reportes'],
    queryFn: fetchReportes,
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const totalProductos = data?.products?.meta?.total ?? 0;
  const totalOrdenes = data?.orders?.meta?.total ?? 0;
  const totalArtesanos = data?.users?.meta?.total ?? 0;

  const ingresos = (data?.orders?.data ?? []).reduce((sum: number, o: any) => {
    return sum + (parseFloat(o.total) || 0);
  }, 0);

  const stats = [
    { label: 'Ingresos totales', value: formatCOP(ingresos), icon: TrendingUp, color: '#d4751a' },
    { label: 'Pedidos', value: totalOrdenes, icon: ShoppingBag, color: '#10b981' },
    { label: 'Productos activos', value: totalProductos, icon: Package, color: '#6366f1' },
    { label: 'Artesanos', value: totalArtesanos, icon: Users, color: '#f59e0b' },
  ];

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm mb-8"
        >
          <ArrowLeft size={16} /> Panel de administración
        </Link>

        <h1
          className="text-3xl font-bold text-gray-900 dark:text-white mb-8"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Reportes
        </h1>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {stats.map((s) => (
              <div key={s.label} className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${s.color}20` }}
                >
                  <s.icon size={18} style={{ color: s.color }} />
                </div>
                <p className="text-gray-500 dark:text-white/40 text-xs mb-1">{s.label}</p>
                <p className="text-gray-900 dark:text-white text-2xl font-bold">{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Productos recientes */}
        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6">
          <h2
            className="text-lg font-bold text-gray-900 dark:text-white mb-5"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Productos recientes
          </h2>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (data?.products?.data ?? []).length === 0 ? (
            <p className="text-gray-500 dark:text-white/40 text-sm">No hay productos.</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-white/5">
              {(data?.products?.data ?? []).slice(0, 10).map((p: any) => (
                <div key={p.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/5 shrink-0">
                      {p.images?.[0] && (
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div>
                      <p className="text-gray-900 dark:text-white text-sm font-medium">{p.name}</p>
                      <p className="text-gray-500 dark:text-white/40 text-xs">{p.category?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[#d4751a] text-sm font-bold">{formatCOP(p.price)}</p>
                    <p className="text-gray-500 dark:text-white/40 text-xs">{p.stock} en stock</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
