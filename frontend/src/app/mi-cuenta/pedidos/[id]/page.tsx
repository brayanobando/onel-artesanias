'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle, Circle, Truck, Package, Clock, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCOP } from '@/lib/utils';
import { useEffect } from 'react';

const TIMELINE = [
  { status: 'PENDIENTE', label: 'Pedido recibido', icon: Clock },
  { status: 'CONFIRMADO', label: 'Pago confirmado', icon: CheckCircle },
  { status: 'PREPARANDO', label: 'En preparación', icon: Package },
  { status: 'ENVIADO', label: 'Enviado', icon: Truck },
  { status: 'ENTREGADO', label: 'Entregado', icon: CheckCircle },
];

const STATUS_ORDER: Record<string, number> = {
  PENDIENTE: 0, CONFIRMADO: 1, PREPARANDO: 2, ENVIADO: 3, ENTREGADO: 4, CANCELADO: -1,
};

export default function SeguimientoPedidoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, router]);

  const { data: order, isLoading } = useQuery({
    queryKey: ['pedido-detalle', id],
    queryFn: () => api.get(`/orders/${id}`).then((r) => r.data),
    enabled: !!id && isAuthenticated,
  });

  if (isLoading) {
    return (
      <main className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#d4751a] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!order) return null;

  const currentIdx = STATUS_ORDER[order.status] ?? 0;
  const isCancelled = order.status === 'CANCELADO';

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4">
        <Link href="/mi-cuenta?tab=pedidos" className="inline-flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm mb-8">
          <ArrowLeft size={16} /> Mis pedidos
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
          Pedido #{order.orderNumber}
        </h1>
        <p className="text-gray-500 dark:text-white/40 text-sm mb-8">{new Date(order.createdAt).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        {/* Línea de tiempo */}
        {isCancelled ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 mb-6 flex items-center gap-4">
            <XCircle size={32} className="text-red-400 shrink-0" />
            <div>
              <p className="text-red-300 font-semibold">Pedido cancelado</p>
              <p className="text-gray-500 dark:text-white/50 text-sm">Este pedido fue cancelado y el stock fue restaurado.</p>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6 mb-6">
            <h2 className="text-gray-500 dark:text-white/50 text-xs font-semibold uppercase tracking-wider mb-6">Estado del pedido</h2>
            <div className="relative">
              {/* Línea conectora */}
              <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-white/5" />

              <div className="space-y-6">
                {TIMELINE.map((step, idx) => {
                  const done = idx <= currentIdx;
                  const active = idx === currentIdx;
                  const Icon = step.icon;
                  return (
                    <div key={step.status} className="flex items-start gap-4 relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 border-2 transition-all ${
                        done ? 'bg-[#d4751a] border-[#d4751a]' : 'bg-gray-200 dark:bg-[#0d0702] border-gray-200 dark:border-white/10'
                      } ${active ? 'ring-4 ring-[#d4751a]/20' : ''}`}>
                        <Icon size={14} className={done ? 'text-gray-900 dark:text-white' : 'text-gray-300 dark:text-white/20'} />
                      </div>
                      <div className="pt-1">
                        <p className={`text-sm font-medium ${done ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-white/30'}`}>{step.label}</p>
                        {active && <p className="text-[#d4751a] text-xs mt-0.5">Estado actual</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Info de envío */}
        {order.trackingNumber && (
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Truck size={18} className="text-cyan-400" />
              <h2 className="text-cyan-300 font-semibold text-sm">Información de envío</h2>
            </div>
            <div className="space-y-1.5 text-sm">
              <p className="text-gray-600 dark:text-white/60">Transportadora: <span className="text-gray-900 dark:text-white font-medium">{order.carrier}</span></p>
              <p className="text-gray-600 dark:text-white/60">Número de guía: <span className="text-gray-900 dark:text-white font-mono font-medium">{order.trackingNumber}</span></p>
              {order.estimatedDelivery && (
                <p className="text-gray-600 dark:text-white/60">Entrega estimada: <span className="text-gray-900 dark:text-white font-medium">{new Date(order.estimatedDelivery).toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span></p>
              )}
            </div>
          </div>
        )}

        {/* Resumen de productos */}
        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6 mb-6">
          <h2 className="text-gray-500 dark:text-white/50 text-xs font-semibold uppercase tracking-wider mb-4">Productos</h2>
          <div className="space-y-3">
            {order.items?.map((item: any) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/5 shrink-0">
                  {item.product?.images?.[0] && <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 dark:text-white text-sm font-medium truncate">{item.product?.name}</p>
                  <p className="text-gray-500 dark:text-white/40 text-xs">Cantidad: {item.quantity}</p>
                </div>
                <span className="text-[#d4751a] text-sm font-bold shrink-0">{formatCOP(item.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-white/50">Subtotal</span>
              <span className="text-gray-900 dark:text-white">{formatCOP(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-white/50">Envío</span>
              <span className="text-gray-900 dark:text-white">{parseFloat(order.shippingCost) === 0 ? 'Gratis' : formatCOP(order.shippingCost)}</span>
            </div>
            <div className="flex justify-between font-bold mt-2 pt-2 border-t border-gray-100 dark:border-white/5">
              <span className="text-gray-900 dark:text-white">Total</span>
              <span className="text-[#d4751a]">{formatCOP(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Pago */}
        {order.payment && (
          <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6">
            <h2 className="text-gray-500 dark:text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">Pago</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-900 dark:text-white text-sm">Método: <span className="text-gray-600 dark:text-white/60">{order.payment.method}</span></p>
                <p className="text-gray-900 dark:text-white text-sm">Monto: <span className="text-[#d4751a] font-bold">{formatCOP(order.payment.amount)}</span></p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                order.payment.status === 'APROBADO' ? 'text-green-400 bg-green-400/10 border-green-400/20' :
                order.payment.status === 'PENDIENTE' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' :
                'text-red-400 bg-red-400/10 border-red-400/20'
              }`}>
                {order.payment.status}
              </span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
