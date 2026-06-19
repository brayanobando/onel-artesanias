'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Package, ShoppingBag, TrendingUp, AlertTriangle,
  Plus, Eye, ArrowRight, Star,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCOP } from '@/lib/utils';

async function fetchDashboard(artesanoId: string) {
  const [productos, pedidos] = await Promise.all([
    api.get(`/products?artesanoId=${artesanoId}&limit=100`).then((r) => r.data),
    api.get('/orders?limit=50').then((r) => r.data).catch(() => ({ data: [], meta: { total: 0 } })),
  ]);
  return { productos, pedidos };
}

export default function ArtesanoDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'ARTESANO' && user?.role !== 'ADMIN') router.push('/');
  }, [isAuthenticated, user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['artesano-dashboard', user?.id],
    queryFn: () => fetchDashboard(user!.id),
    enabled: !!user,
  });

  const productos = data?.productos?.data ?? [];
  const pedidos = data?.pedidos?.data ?? [];

  const totalProductos = productos.length;
  const agotados = productos.filter((p: any) => p.stock === 0).length;
  const bajoStock = productos.filter((p: any) => p.stock > 0 && p.stock <= 3).length;
  const pedidosNuevos = pedidos.filter((p: any) => p.status === 'PENDIENTE').length;
  const ventasMes = pedidos.reduce((s: number, o: any) => s + parseFloat(o.total || 0), 0);

  const stats = [
    { label: 'Productos publicados', value: totalProductos, icon: Package, color: '#d4751a' },
    { label: 'Pedidos nuevos', value: pedidosNuevos, icon: ShoppingBag, color: '#10b981', alert: pedidosNuevos > 0 },
    { label: 'Ventas totales', value: formatCOP(ventasMes), icon: TrendingUp, color: '#6366f1' },
    { label: 'Productos agotados', value: agotados, icon: AlertTriangle, color: '#ef4444', alert: agotados > 0 },
  ];

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-1">Panel de artesano</p>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
              Bienvenido, {user?.firstName} 👋
            </h1>
          </div>
          <Link
            href="/artesano/productos/nuevo"
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity text-sm"
          >
            <Plus size={16} /> Nuevo producto
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />
              ))
            : stats.map((s) => (
                <div key={s.label} className={`bg-white dark:bg-[#130b05] border rounded-2xl p-5 ${s.alert ? 'border-red-500/30' : 'border-gray-200 dark:border-white/8'}`}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${s.color}20` }}>
                    <s.icon size={18} style={{ color: s.color }} />
                  </div>
                  <p className="text-gray-500 dark:text-white/40 text-xs mb-1">{s.label}</p>
                  <p className="text-gray-900 dark:text-white text-2xl font-bold">{s.value}</p>
                </div>
              ))}
        </div>

        {/* Alertas */}
        {(bajoStock > 0 || agotados > 0) && (
          <div className="mb-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-start gap-3">
            <AlertTriangle size={20} className="text-yellow-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-400 font-semibold text-sm">Alertas de inventario</p>
              <p className="text-gray-500 dark:text-white/50 text-sm mt-0.5">
                {agotados > 0 && `${agotados} producto(s) agotado(s). `}
                {bajoStock > 0 && `${bajoStock} producto(s) con stock bajo (≤3 unidades).`}
              </p>
            </div>
            <Link href="/artesano/productos" className="ml-auto text-yellow-400 text-sm hover:underline whitespace-nowrap">
              Ver inventario →
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Productos recientes */}
          <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-gray-900 dark:text-white font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>Mis productos</h2>
              <Link href="/artesano/productos" className="text-[#d4751a] text-xs hover:underline flex items-center gap-1">
                Ver todos <ArrowRight size={12} />
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />)}</div>
            ) : productos.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-white/40 text-sm mb-3">Aún no tienes productos.</p>
                <Link href="/artesano/productos/nuevo" className="text-[#d4751a] text-sm hover:underline">+ Crear tu primer producto</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {productos.slice(0, 5).map((p: any) => (
                  <div key={p.id} className="flex items-center gap-3 py-2">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/5 shrink-0">
                      {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 dark:text-white text-sm font-medium truncate">{p.name}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[#d4751a] text-xs">{formatCOP(p.price)}</span>
                        <span className={`text-xs ${p.stock === 0 ? 'text-red-400' : p.stock <= 3 ? 'text-yellow-400' : 'text-gray-400 dark:text-white/30'}`}>
                          {p.stock === 0 ? 'Agotado' : `${p.stock} uds.`}
                        </span>
                      </div>
                    </div>
                    <Link href={`/artesano/productos/${p.id}/editar`} className="text-gray-400 dark:text-white/30 hover:text-[#d4751a] transition-colors">
                      <Eye size={15} />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pedidos recientes */}
          <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-gray-900 dark:text-white font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>Pedidos recientes</h2>
              <Link href="/artesano/pedidos" className="text-[#d4751a] text-xs hover:underline flex items-center gap-1">
                Ver todos <ArrowRight size={12} />
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />)}</div>
            ) : pedidos.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-white/40 text-sm">Aún no tienes pedidos.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {pedidos.slice(0, 5).map((o: any) => (
                  <Link key={o.id} href={`/artesano/pedidos/${o.id}`} className="flex items-center justify-between py-2 hover:bg-white/3 rounded-lg px-1 transition-colors">
                    <div>
                      <p className="text-gray-900 dark:text-white text-sm font-mono">#{o.orderNumber}</p>
                      <p className="text-gray-500 dark:text-white/40 text-xs">{o.user?.firstName} {o.user?.lastName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#d4751a] text-sm font-bold">{formatCOP(o.total)}</p>
                      <StatusBadge status={o.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Accesos rápidos */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Nuevo producto', href: '/artesano/productos/nuevo', icon: Plus },
            { label: 'Mi inventario', href: '/artesano/productos', icon: Package },
            { label: 'Mis pedidos', href: '/artesano/pedidos', icon: ShoppingBag },
            { label: 'Mi perfil', href: '/mi-cuenta', icon: Star },
          ].map((item) => (
            <Link key={item.label} href={item.href} className="flex items-center gap-3 p-4 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 hover:border-[#d4751a]/40 rounded-xl transition-colors group">
              <item.icon size={18} className="text-[#d4751a]" />
              <span className="text-white/70 text-sm group-hover:text-gray-900 dark:text-white transition-colors">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDIENTE: 'text-yellow-400',
    CONFIRMADO: 'text-blue-400',
    PREPARANDO: 'text-purple-400',
    ENVIADO: 'text-cyan-400',
    ENTREGADO: 'text-green-400',
    CANCELADO: 'text-red-400',
  };
  const labels: Record<string, string> = {
    PENDIENTE: 'Pendiente', CONFIRMADO: 'Confirmado', PREPARANDO: 'Preparando',
    ENVIADO: 'Enviado', ENTREGADO: 'Entregado', CANCELADO: 'Cancelado',
  };
  return <span className={`text-xs ${map[status] ?? 'text-gray-500 dark:text-white/40'}`}>{labels[status] ?? status}</span>;
}
