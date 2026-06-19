'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Users,
  Plus,
  AlertTriangle,
  ChevronRight,
  BarChart3,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { reportsApi, ordersApi, productsApi } from '@/lib/api';
import { formatCOP, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, cn } from '@/lib/utils';
import type { Order, Product } from '@/types';

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color = 'amber',
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  const colors: Record<string, string> = {
    amber: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    sky: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
    purple: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
  };

  return (
    <div className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-11 h-11 rounded-xl border flex items-center justify-center', colors[color])}>
          <Icon size={20} />
        </div>
      </div>
      <p className="text-gray-900 dark:text-white font-bold text-2xl mb-0.5">{value}</p>
      <p className="text-gray-500 dark:text-white/50 text-sm">{label}</p>
      {sub && <p className="text-gray-400 dark:text-white/30 text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=/admin');
      return;
    }
    if (user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user]);

  const { data: dashboard } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => reportsApi.dashboard().then((r) => r.data),
    enabled: user?.role === 'ADMIN',
  });

  const { data: recentOrdersData } = useQuery({
    queryKey: ['admin-orders-recent'],
    queryFn: () => ordersApi.getAll({ limit: 5, page: 1 }).then((r) => r.data?.data as Order[]),
    enabled: user?.role === 'ADMIN',
  });

  const { data: lowStockData } = useQuery({
    queryKey: ['admin-products-low-stock'],
    queryFn: () =>
      productsApi.getAll({ limit: 10 }).then((r) =>
        (r.data?.data as Product[]).filter((p) => p.stock <= 5),
      ),
    enabled: user?.role === 'ADMIN',
  });

  const recentOrders = recentOrdersData || [];
  const lowStockProducts = lowStockData || [];

  const stats = [
    {
      icon: TrendingUp,
      label: 'Total ventas',
      value: dashboard?.totalRevenue ? formatCOP(dashboard.totalRevenue) : '—',
      sub: 'Este mes',
      color: 'amber',
    },
    {
      icon: ShoppingBag,
      label: 'Pedidos',
      value: dashboard?.totalOrders ? String(dashboard.totalOrders) : '—',
      sub: 'Total',
      color: 'emerald',
    },
    {
      icon: Package,
      label: 'Productos',
      value: dashboard?.totalProducts ? String(dashboard.totalProducts) : '—',
      sub: 'Activos',
      color: 'sky',
    },
    {
      icon: Users,
      label: 'Usuarios',
      value: dashboard?.totalUsers ? String(dashboard.totalUsers) : '—',
      sub: 'Registrados',
      color: 'purple',
    },
  ];

  // Simulated revenue data for bar chart
  const chartData = [
    { label: 'Ene', value: 65 },
    { label: 'Feb', value: 45 },
    { label: 'Mar', value: 80 },
    { label: 'Abr', value: 55 },
    { label: 'May', value: 90 },
    { label: 'Jun', value: 70 },
    { label: 'Jul', value: 85 },
    { label: 'Ago', value: 100 },
    { label: 'Sep', value: 75 },
    { label: 'Oct', value: 88 },
    { label: 'Nov', value: 95 },
    { label: 'Dic', value: 60 },
  ];

  if (!isAuthenticated || user?.role !== 'ADMIN') return null;

  return (
    <main className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-1">
              Panel de administración
            </p>
            <h1
              className="text-gray-900 dark:text-white text-3xl font-bold"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Dashboard
            </h1>
            <p className="text-gray-500 dark:text-white/40 text-sm mt-0.5">
              Bienvenido, {user.firstName}
            </p>
          </div>

          {/* Quick actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin/productos/nuevo"
              className="flex items-center gap-2 bg-[#d4751a] hover:bg-[#c06518] text-gray-900 dark:text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors"
            >
              <Plus size={16} />
              Nuevo producto
            </Link>
            <Link
              href="/admin/reportes"
              className="flex items-center gap-2 border border-gray-200 dark:border-white/15 text-white/70 hover:text-gray-900 dark:text-white text-sm px-4 py-2.5 rounded-xl transition-colors"
            >
              <BarChart3 size={16} />
              Reportes
            </Link>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Revenue chart */}
          <div className="lg:col-span-2 bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2
                className="text-gray-900 dark:text-white font-bold text-lg"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Ventas mensuales
              </h2>
              <span className="text-gray-400 dark:text-white/30 text-xs">Este año</span>
            </div>

            {/* Simple bar chart with divs */}
            <div className="flex items-end gap-2 h-40">
              {chartData.map((d) => (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-sm bg-gradient-to-t from-[#d4751a] to-[#e8941f] opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                    style={{ height: `${d.value}%` }}
                    title={`${d.label}: ${d.value}%`}
                  />
                  <span className="text-gray-400 dark:text-white/30 text-[9px]">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Low stock alert */}
          <div className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <AlertTriangle size={16} className="text-yellow-400" />
              <h2
                className="text-gray-900 dark:text-white font-bold"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Stock bajo
              </h2>
            </div>

            {lowStockProducts.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 dark:text-white/30 text-sm">No hay productos con stock bajo</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-black/30 flex-shrink-0">
                      {p.images?.[0] ? (
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm">🌀</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 dark:text-white text-xs font-medium line-clamp-1">{p.name}</p>
                    </div>
                    <span
                      className={cn(
                        'text-xs font-bold px-1.5 py-0.5 rounded flex-shrink-0',
                        p.stock === 0
                          ? 'text-red-400 bg-red-400/10'
                          : 'text-yellow-400 bg-yellow-400/10',
                      )}
                    >
                      {p.stock}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent orders */}
        <div className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/8">
            <h2
              className="text-gray-900 dark:text-white font-bold"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Pedidos recientes
            </h2>
            <Link
              href="/admin/pedidos"
              className="flex items-center gap-1 text-[#d4751a] text-xs font-semibold hover:underline"
            >
              Ver todos <ChevronRight size={12} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-400 dark:text-white/30 text-sm">No hay pedidos recientes</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/5">
                    {['Pedido', 'Cliente', 'Fecha', 'Total', 'Estado'].map((h) => (
                      <th
                        key={h}
                        className="text-left text-gray-400 dark:text-white/30 text-xs font-semibold tracking-wider px-6 py-3"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-gray-100 dark:border-white/5 hover:bg-white/2 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className="text-gray-900 dark:text-white text-sm font-mono">#{order.orderNumber}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white/70 text-sm">
                          {order.user?.firstName} {order.user?.lastName}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-500 dark:text-white/40 text-xs">{formatDate(order.createdAt)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#d4751a] font-bold text-sm">
                          {formatCOP(order.total)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            'text-xs font-bold px-2.5 py-1 rounded-full border',
                            ORDER_STATUS_COLORS[order.status],
                          )}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
