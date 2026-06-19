'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  MapPin,
  CreditCard,
  CheckCircle,
  ChevronRight,
  Loader2,
  Shield,
  Truck,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { useCartStore, SHIPPING_COST_VALUE } from '@/store/cartStore';
import { ordersApi, paymentsApi } from '@/lib/api';
import { formatCOP, cn } from '@/lib/utils';

// ── Schemas ──────────────────────────────────────────────────────────────────
const addressSchema = z.object({
  firstName: z.string().min(2, 'Requerido'),
  lastName: z.string().min(2, 'Requerido'),
  cedula: z.string().min(5, 'Cédula inválida'),
  street: z.string().min(5, 'Dirección requerida'),
  city: z.string().min(2, 'Requerido'),
  department: z.string().min(2, 'Requerido'),
  phone: z.string().min(7, 'Teléfono requerido'),
  notes: z.string().optional(),
});

type AddressForm = z.infer<typeof addressSchema>;

const DEPARTMENTS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bolívar', 'Boyacá', 'Caldas',
  'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca',
  'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño',
  'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés', 'Santander',
  'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada',
];

const STEPS = [
  { id: 1, label: 'Dirección', icon: MapPin },
  { id: 2, label: 'Pago', icon: CreditCard },
  { id: 3, label: 'Confirmación', icon: CheckCircle },
];

function InputField({
  label,
  error,
  className = '',
  ...props
}: { label: string; error?: string; className?: string; [k: string]: any }) {
  return (
    <div className={className}>
      <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">{label}</label>
      <input
        className={cn(
          'w-full bg-gray-50 dark:bg-[#1a0f07] border rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm placeholder-white/20 focus:outline-none transition-colors',
          error ? 'border-red-500/50 focus:border-red-500' : 'border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50',
        )}
        {...props}
      />
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { items, subtotal, total, clearCart } = useCartStore();

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'WOMPI' | 'MOCK'>('WOMPI');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const sub = subtotal();
  const tot = total();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Debes iniciar sesión para continuar');
      router.push('/auth/login?redirect=/checkout');
    }
  }, [isAuthenticated]);

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0 && step < 3) {
      router.push('/carrito');
    }
  }, [items]);

  const addressForm = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    },
  });

  const onSubmitAddress = async (data: AddressForm) => {
    setIsProcessing(true);
    try {
      const orderPayload = {
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        address: {
          label: 'Principal',
          street: data.street,
          city: data.city,
          department: data.department,
          country: 'Colombia',
        },
        notes: data.notes,
      };
      const res = await ordersApi.create(orderPayload);
      setOrderId(res.data.id);
      setOrderNumber(res.data.orderNumber);
      setStep(2);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al crear el pedido');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    if (!orderId) return;
    setIsProcessing(true);
    try {
      const payRes = await paymentsApi.initiate({ orderId, method: paymentMethod });
      if (paymentMethod === 'MOCK') {
        await paymentsApi.mockApprove(payRes.data.id);
      }
      clearCart();
      setStep(3);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al procesar el pago');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <main className="min-h-screen pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-1">
            Finalizar compra
          </p>
          <h1
            className="text-gray-900 dark:text-white text-3xl font-bold"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Checkout
          </h1>
        </div>

        {/* Progress steps */}
        <div className="flex items-center mb-12">
          {STEPS.map((s, idx) => (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all',
                    step > s.id
                      ? 'bg-[#d4751a] border-[#d4751a]'
                      : step === s.id
                      ? 'border-[#d4751a] bg-[#d4751a]/15'
                      : 'border-gray-200 dark:border-white/15 bg-transparent',
                  )}
                >
                  <s.icon
                    size={16}
                    className={step >= s.id ? 'text-[#d4751a]' : 'text-gray-400 dark:text-white/30'}
                    style={step > s.id ? { color: 'white' } : {}}
                  />
                </div>
                <p
                  className={cn(
                    'text-xs mt-1.5 font-medium',
                    step >= s.id ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-white/30',
                  )}
                >
                  {s.label}
                </p>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-px mx-3 mb-5 transition-colors',
                    step > s.id ? 'bg-[#d4751a]' : 'bg-white/10',
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Step 1: Address */}
            {step === 1 && (
              <div className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 rounded-2xl p-6">
                <h2
                  className="text-gray-900 dark:text-white font-bold text-xl mb-6 flex items-center gap-2"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  <MapPin size={18} className="text-[#d4751a]" />
                  Dirección de entrega
                </h2>

                <form onSubmit={addressForm.handleSubmit(onSubmitAddress)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="Nombre"
                      placeholder="Ana"
                      error={addressForm.formState.errors.firstName?.message}
                      {...addressForm.register('firstName')}
                    />
                    <InputField
                      label="Apellido"
                      placeholder="Martínez"
                      error={addressForm.formState.errors.lastName?.message}
                      {...addressForm.register('lastName')}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="Cédula"
                      placeholder="12345678"
                      error={addressForm.formState.errors.cedula?.message}
                      {...addressForm.register('cedula')}
                    />
                    <InputField
                      label="Teléfono"
                      placeholder="+57 300 000 0000"
                      type="tel"
                      error={addressForm.formState.errors.phone?.message}
                      {...addressForm.register('phone')}
                    />
                  </div>
                  <InputField
                    label="Dirección"
                    placeholder="Calle 10 #5-30, Barrio El Centro"
                    error={addressForm.formState.errors.street?.message}
                    {...addressForm.register('street')}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="Ciudad / Municipio"
                      placeholder="Puerto Asís"
                      error={addressForm.formState.errors.city?.message}
                      {...addressForm.register('city')}
                    />
                    <div>
                      <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">Departamento</label>
                      <select
                        className={cn(
                          'w-full bg-gray-50 dark:bg-[#1a0f07] border rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none transition-colors appearance-none cursor-pointer',
                          addressForm.formState.errors.department
                            ? 'border-red-500/50'
                            : 'border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50',
                        )}
                        {...addressForm.register('department')}
                      >
                        <option value="" className="bg-gray-50 dark:bg-[#1a0f07]">Selecciona...</option>
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d} className="bg-gray-50 dark:bg-[#1a0f07]">{d}</option>
                        ))}
                      </select>
                      {addressForm.formState.errors.department && (
                        <p className="text-red-400 text-xs mt-1">
                          {addressForm.formState.errors.department.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">
                      Notas adicionales (opcional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Instrucciones de entrega, referencias, etc."
                      className="w-full bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm placeholder-white/20 focus:outline-none resize-none"
                      {...addressForm.register('notes')}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all mt-2 disabled:opacity-70"
                  >
                    {isProcessing ? <Loader2 size={16} className="animate-spin" /> : null}
                    Continuar al pago
                    <ChevronRight size={16} />
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 rounded-2xl p-6">
                <h2
                  className="text-gray-900 dark:text-white font-bold text-xl mb-6 flex items-center gap-2"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  <CreditCard size={18} className="text-[#d4751a]" />
                  Método de pago
                </h2>

                <div className="space-y-3 mb-6">
                  {/* Wompi */}
                  <button
                    onClick={() => setPaymentMethod('WOMPI')}
                    className={cn(
                      'w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left',
                      paymentMethod === 'WOMPI'
                        ? 'border-[#d4751a]/50 bg-[#d4751a]/10'
                        : 'border-gray-200 dark:border-white/10 hover:border-gray-200 dark:border-white/20',
                    )}
                  >
                    <div
                      className={cn(
                        'w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors',
                        paymentMethod === 'WOMPI' ? 'border-[#d4751a] bg-[#d4751a]' : 'border-white/30',
                      )}
                    />
                    <div>
                      <p className="text-gray-900 dark:text-white font-medium text-sm">Wompi — Tarjeta / PSE</p>
                      <p className="text-gray-500 dark:text-white/40 text-xs">Pago seguro con Bancolombia, PSE, tarjetas</p>
                    </div>
                    <Shield size={20} className="text-[#d4751a] ml-auto" />
                  </button>

                  {/* Mock (dev) */}
                  <button
                    onClick={() => setPaymentMethod('MOCK')}
                    className={cn(
                      'w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left',
                      paymentMethod === 'MOCK'
                        ? 'border-[#d4751a]/50 bg-[#d4751a]/10'
                        : 'border-gray-200 dark:border-white/10 hover:border-gray-200 dark:border-white/20',
                    )}
                  >
                    <div
                      className={cn(
                        'w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors',
                        paymentMethod === 'MOCK' ? 'border-[#d4751a] bg-[#d4751a]' : 'border-white/30',
                      )}
                    />
                    <div>
                      <p className="text-gray-900 dark:text-white font-medium text-sm">
                        Probar con mock{' '}
                        <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded px-1 py-0.5">
                          DEV
                        </span>
                      </p>
                      <p className="text-gray-500 dark:text-white/40 text-xs">Simula un pago aprobado para pruebas</p>
                    </div>
                  </button>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 border border-gray-200 dark:border-white/15 text-gray-600 dark:text-white/60 hover:text-gray-900 dark:text-white px-4 py-3 rounded-xl text-sm transition-colors"
                  >
                    <ArrowLeft size={14} />
                    Atrás
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all disabled:opacity-70"
                  >
                    {isProcessing ? <Loader2 size={16} className="animate-spin" /> : null}
                    {isProcessing ? 'Procesando...' : `Pagar ${formatCOP(tot)}`}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div className="bg-gray-50 dark:bg-[#1a0f07] border border-[#d4751a]/30 rounded-2xl p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-[#d4751a]/15 border-2 border-[#d4751a]/50 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle size={36} className="text-[#d4751a]" />
                </div>
                <h2
                  className="text-gray-900 dark:text-white text-2xl font-bold mb-2"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  ¡Pedido confirmado!
                </h2>
                {orderNumber && (
                  <p className="text-[#d4751a] font-mono text-sm mb-3"># {orderNumber}</p>
                )}
                <p className="text-gray-500 dark:text-white/50 text-sm max-w-sm mx-auto mb-8">
                  Gracias por apoyar el arte artesanal colombiano. Recibirás un email con los
                  detalles de tu pedido y el seguimiento de envío.
                </p>

                <div className="flex items-center justify-center gap-2 bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3 mb-6">
                  <Truck size={16} className="text-[#d4751a]" />
                  <p className="text-gray-600 dark:text-white/60 text-sm">
                    Entrega estimada: 3–7 días hábiles a todo Colombia
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/mi-cuenta?tab=pedidos"
                    className="inline-flex items-center justify-center gap-2 bg-[#d4751a] hover:bg-[#c06518] text-gray-900 dark:text-white font-bold px-6 py-3 rounded-xl transition-colors"
                  >
                    Ver mis pedidos
                  </Link>
                  <Link
                    href="/tienda"
                    className="inline-flex items-center justify-center gap-2 border border-gray-200 dark:border-white/15 text-white/70 hover:text-gray-900 dark:text-white px-6 py-3 rounded-xl text-sm transition-colors"
                  >
                    Seguir comprando
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          {step < 3 && (
            <div className="lg:col-span-1">
              <div className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 rounded-2xl p-5 sticky top-24">
                <h3
                  className="text-gray-900 dark:text-white font-bold text-base mb-4"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Resumen
                </h3>

                <div className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-black/30">
                        {item.product.images?.[0] ? (
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg">🌀</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 dark:text-white text-xs font-medium line-clamp-1">{item.product.name}</p>
                        <p className="text-gray-500 dark:text-white/40 text-xs">x{item.quantity}</p>
                      </div>
                      <p className="text-[#d4751a] text-xs font-bold flex-shrink-0">
                        {formatCOP(item.product.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 dark:border-white/10 pt-3 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500 dark:text-white/50">Subtotal</span>
                    <span className="text-gray-900 dark:text-white">{formatCOP(sub)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500 dark:text-white/50">Envío</span>
                    <span className="text-gray-900 dark:text-white">{formatCOP(SHIPPING_COST_VALUE)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-gray-200 dark:border-white/10">
                    <span className="text-gray-900 dark:text-white">Total</span>
                    <span className="text-[#d4751a]">{formatCOP(tot)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
