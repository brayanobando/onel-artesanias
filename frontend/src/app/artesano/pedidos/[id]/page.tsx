'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Truck, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCOP } from '@/lib/utils';
import toast from 'react-hot-toast';

const ESTADOS = ['PENDIENTE', 'CONFIRMADO', 'PREPARANDO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'];
const STATUS_LABEL: Record<string, string> = {
  PENDIENTE: 'Pendiente', CONFIRMADO: 'Confirmado', PREPARANDO: 'Preparando',
  ENVIADO: 'Enviado', ENTREGADO: 'Entregado', CANCELADO: 'Cancelado',
};
const STATUS_COLOR: Record<string, string> = {
  PENDIENTE: 'text-yellow-400', CONFIRMADO: 'text-blue-400', PREPARANDO: 'text-purple-400',
  ENVIADO: 'text-cyan-400', ENTREGADO: 'text-green-400', CANCELADO: 'text-red-400',
};

export default function DetallePedidoArtesanoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const [nuevoEstado, setNuevoEstado] = useState('');
  const [shipping, setShipping] = useState({ carrier: '', trackingNumber: '', estimatedDelivery: '' });
  const [showShipping, setShowShipping] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, router]);

  const { data: order, isLoading } = useQuery({
    queryKey: ['artesano-pedido', id],
    queryFn: () => api.get(`/orders/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => api.patch(`/orders/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Estado actualizado');
      queryClient.invalidateQueries({ queryKey: ['artesano-pedido', id] });
      queryClient.invalidateQueries({ queryKey: ['artesano-pedidos'] });
      setNuevoEstado('');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error'),
  });

  const shippingMutation = useMutation({
    mutationFn: (data: typeof shipping) => api.patch(`/orders/${id}/shipping`, data),
    onSuccess: () => {
      toast.success('Envío registrado correctamente');
      queryClient.invalidateQueries({ queryKey: ['artesano-pedido', id] });
      queryClient.invalidateQueries({ queryKey: ['artesano-pedidos'] });
      setShowShipping(false);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al registrar envío'),
  });

  if (isLoading) {
    return (
      <main className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#d4751a] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!order) return null;

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4">
        <Link href="/artesano/pedidos" className="inline-flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm mb-8">
          <ArrowLeft size={16} /> Mis pedidos
        </Link>

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
              Pedido #{order.orderNumber}
            </h1>
            <p className="text-gray-500 dark:text-white/40 text-sm">{new Date(order.createdAt).toLocaleString('es-CO')}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold bg-white/5 border border-gray-200 dark:border-white/10 ${STATUS_COLOR[order.status]}`}>
            {STATUS_LABEL[order.status]}
          </span>
        </div>

        {/* Cliente */}
        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6 mb-5">
          <h2 className="text-gray-500 dark:text-white/50 text-xs font-semibold uppercase tracking-wider mb-4">Datos del cliente</h2>
          <p className="text-gray-900 dark:text-white font-medium">{order.user?.firstName} {order.user?.lastName}</p>
          <p className="text-gray-500 dark:text-white/50 text-sm">{order.user?.email}</p>
          {order.user?.phone && <p className="text-gray-500 dark:text-white/50 text-sm">{order.user.phone}</p>}
          {order.address && (
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-white/5">
              <p className="text-gray-400 dark:text-white/30 text-xs mb-1">Dirección de envío</p>
              <p className="text-gray-600 dark:text-white/60 text-sm">{order.address.street}, {order.address.city}, {order.address.department}</p>
            </div>
          )}
          {order.notes && (
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-white/5">
              <p className="text-gray-400 dark:text-white/30 text-xs mb-1">Notas del cliente</p>
              <p className="text-gray-600 dark:text-white/60 text-sm italic">"{order.notes}"</p>
            </div>
          )}
        </div>

        {/* Productos */}
        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6 mb-5">
          <h2 className="text-gray-500 dark:text-white/50 text-xs font-semibold uppercase tracking-wider mb-4">Productos</h2>
          <div className="space-y-3">
            {order.items?.map((item: any) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/5 shrink-0">
                  {item.product?.images?.[0] && <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 dark:text-white text-sm font-medium">{item.product?.name}</p>
                  <p className="text-gray-500 dark:text-white/40 text-xs">x{item.quantity} · {formatCOP(item.unitPrice)} c/u</p>
                </div>
                <span className="text-[#d4751a] text-sm font-bold">{formatCOP(item.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5 flex justify-between">
            <span className="text-gray-500 dark:text-white/50 text-sm">Total</span>
            <span className="text-[#d4751a] font-bold">{formatCOP(order.total)}</span>
          </div>
        </div>

        {/* Info de envío si existe */}
        {order.trackingNumber && (
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-6 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <Truck size={18} className="text-cyan-400" />
              <h2 className="text-cyan-300 font-semibold text-sm">Información de envío</h2>
            </div>
            <p className="text-white/70 text-sm">Transportadora: <span className="text-gray-900 dark:text-white font-medium">{order.carrier}</span></p>
            <p className="text-white/70 text-sm">Guía: <span className="text-gray-900 dark:text-white font-mono font-medium">{order.trackingNumber}</span></p>
            {order.estimatedDelivery && (
              <p className="text-white/70 text-sm">Entrega estimada: <span className="text-gray-900 dark:text-white font-medium">{new Date(order.estimatedDelivery).toLocaleDateString('es-CO')}</span></p>
            )}
          </div>
        )}

        {/* Acciones */}
        {!['ENTREGADO', 'CANCELADO'].includes(order.status) && (
          <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6 mb-5 space-y-5">
            <h2 className="text-gray-500 dark:text-white/50 text-xs font-semibold uppercase tracking-wider">Acciones</h2>

            {/* Cambiar estado */}
            <div>
              <p className="text-gray-900 dark:text-white text-sm font-medium mb-2 flex items-center gap-2"><RefreshCw size={14} className="text-[#d4751a]" /> Actualizar estado</p>
              <div className="flex gap-2 flex-wrap">
                {ESTADOS.filter((s) => s !== order.status && s !== 'CANCELADO').map((s) => (
                  <button key={s} onClick={() => statusMutation.mutate(s)} disabled={statusMutation.isPending}
                    className="px-3 py-1.5 bg-white/5 border border-gray-200 dark:border-white/10 hover:border-[#d4751a]/40 text-white/70 hover:text-gray-900 dark:text-white rounded-lg text-xs transition-colors disabled:opacity-50">
                    → {STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
            </div>

            {/* Registrar envío */}
            {order.status !== 'ENVIADO' && (
              <div>
                <button onClick={() => setShowShipping(!showShipping)}
                  className="flex items-center gap-2 text-[#d4751a] text-sm font-medium hover:underline">
                  <Truck size={15} /> {showShipping ? 'Cancelar' : 'Registrar envío'}
                </button>
                {showShipping && (
                  <div className="mt-4 space-y-3">
                    <input type="text" placeholder="Transportadora (ej. Servientrega)" value={shipping.carrier}
                      onChange={(e) => setShipping((p) => ({ ...p, carrier: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 text-sm focus:outline-none focus:border-[#d4751a]/60" />
                    <input type="text" placeholder="Número de guía" value={shipping.trackingNumber}
                      onChange={(e) => setShipping((p) => ({ ...p, trackingNumber: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 text-sm focus:outline-none focus:border-[#d4751a]/60" />
                    <input type="date" value={shipping.estimatedDelivery}
                      onChange={(e) => setShipping((p) => ({ ...p, estimatedDelivery: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#d4751a]/60" />
                    <button onClick={() => shippingMutation.mutate(shipping)}
                      disabled={!shipping.carrier || !shipping.trackingNumber || shippingMutation.isPending}
                      className="w-full py-2.5 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 text-sm">
                      {shippingMutation.isPending ? 'Registrando…' : 'Confirmar envío'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
