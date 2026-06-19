'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { User, Package, MapPin, Camera, Loader2, ChevronRight, Plus, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { usersApi, ordersApi, api } from '@/lib/api';
import { formatCOP, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, cn } from '@/lib/utils';
import type { Order } from '@/types';

const DEPARTMENTS = [
  'Amazonas','Antioquia','Arauca','Atlántico','Bolívar','Boyacá','Caldas','Caquetá',
  'Casanare','Cauca','Cesar','Chocó','Córdoba','Cundinamarca','Guainía','Guaviare',
  'Huila','La Guajira','Magdalena','Meta','Nariño','Norte de Santander','Putumayo',
  'Quindío','Risaralda','San Andrés','Santander','Sucre','Tolima','Valle del Cauca','Vaupés','Vichada',
];

const TABS = [
  { id: 'perfil', label: 'Perfil', icon: User },
  { id: 'pedidos', label: 'Mis Pedidos', icon: Package },
  { id: 'direcciones', label: 'Mis Direcciones', icon: MapPin },
];

function MiCuentaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, setUser } = useAuthStore();
  const [tab, setTab] = useState(searchParams.get('tab') || 'perfil');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=/mi-cuenta');
    }
  }, [isAuthenticated]);

  const profileForm = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    },
  });

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => ordersApi.getAll().then((r) => r.data?.data as Order[]),
    enabled: isAuthenticated && tab === 'pedidos',
  });

  const handleSaveProfile = async (data: any) => {
    if (!user) return;
    setIsSaving(true);
    try {
      const res = await usersApi.update(user.id, data);
      setUser(res.data);
      toast.success('Perfil actualizado');
    } catch {
      toast.error('Error al actualizar el perfil');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAuthenticated || !user) return null;

  return (
    <main className="min-h-screen pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-[#d4751a]/20 border-2 border-[#d4751a]/40 flex items-center justify-center overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt={user.firstName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[#d4751a] text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {user.firstName[0]}
                </span>
              )}
            </div>
            <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#d4751a] rounded-full flex items-center justify-center border-2 border-[#0d0702]">
              <Camera size={10} className="text-gray-900 dark:text-white" />
            </button>
          </div>
          <div>
            <h1
              className="text-gray-900 dark:text-white text-2xl font-bold"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-gray-500 dark:text-white/40 text-sm">{user.email}</p>
            <span className="inline-block mt-1 text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full bg-[#d4751a]/15 border border-[#d4751a]/30 text-[#d4751a]">
              {user.role}
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar tabs */}
          <nav className="lg:w-48 flex-shrink-0">
            <div className="flex lg:flex-col gap-2">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                    'flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all text-left',
                    tab === id
                      ? 'bg-[#d4751a]/15 border border-[#d4751a]/30 text-[#d4751a]'
                      : 'text-gray-500 dark:text-white/50 hover:text-gray-900 dark:text-white hover:bg-white/5',
                  )}
                >
                  <Icon size={15} />
                  <span className="hidden sm:block">{label}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Perfil tab */}
            {tab === 'perfil' && (
              <div className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 rounded-2xl p-6">
                <h2
                  className="text-gray-900 dark:text-white font-bold text-xl mb-6"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Información personal
                </h2>

                <form onSubmit={profileForm.handleSubmit(handleSaveProfile)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">Nombre</label>
                      <input
                        className="w-full border border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none"
                        {...profileForm.register('firstName')}
                      />
                    </div>
                    <div>
                      <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">Apellido</label>
                      <input
                        className="w-full border border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none"
                        {...profileForm.register('lastName')}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">Email</label>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full bg-gray-100 dark:bg-[#0d0702]/50 border border-gray-100 dark:border-white/5 rounded-xl px-4 py-2.5 text-gray-500 dark:text-white/40 text-sm cursor-not-allowed"
                    />
                    <p className="text-gray-300 dark:text-white/25 text-xs mt-1">El email no se puede cambiar</p>
                  </div>

                  <div>
                    <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">Teléfono</label>
                    <input
                      type="tel"
                      className="w-full border border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none"
                      {...profileForm.register('phone')}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold px-6 py-2.5 rounded-xl transition-all disabled:opacity-70"
                  >
                    {isSaving && <Loader2 size={14} className="animate-spin" />}
                    Guardar cambios
                  </button>
                </form>
              </div>
            )}

            {/* Pedidos tab */}
            {tab === 'pedidos' && (
              <div>
                <h2
                  className="text-gray-900 dark:text-white font-bold text-xl mb-6"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Mis Pedidos
                </h2>

                {ordersLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-24 bg-gray-50 dark:bg-[#1a0f07] border border-gray-100 dark:border-white/5 rounded-2xl animate-pulse" />
                    ))}
                  </div>
                ) : !orders?.length ? (
                  <div className="text-center py-16 bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl">
                    <Package size={36} className="text-white/15 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-white/50 text-sm">Aún no tienes pedidos</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 hover:border-gray-200 dark:border-white/15 rounded-2xl p-5 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div>
                            <p className="text-gray-900 dark:text-white font-semibold text-sm font-mono">
                              #{order.orderNumber}
                            </p>
                            <p className="text-gray-500 dark:text-white/40 text-xs mt-0.5">{formatDate(order.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={cn(
                                'text-xs font-bold px-2.5 py-1 rounded-full border',
                                ORDER_STATUS_COLORS[order.status],
                              )}
                            >
                              {ORDER_STATUS_LABELS[order.status]}
                            </span>
                            <span className="text-[#d4751a] font-bold text-sm">
                              {formatCOP(order.total)}
                            </span>
                          </div>
                        </div>

                        {/* Items preview */}
                        <div className="flex items-center gap-2 mt-3">
                          {order.items?.slice(0, 3).map((item) => (
                            <div
                              key={item.id}
                              className="w-10 h-10 rounded-lg overflow-hidden bg-black/30 flex-shrink-0"
                            >
                              {item.product?.images?.[0] ? (
                                <img
                                  src={item.product.images[0]}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-sm">🌀</div>
                              )}
                            </div>
                          ))}
                          {order.items?.length > 3 && (
                            <span className="text-gray-400 dark:text-white/30 text-xs">+{order.items.length - 3} más</span>
                          )}
                          <Link
                            href={`/mi-cuenta/pedidos/${order.id}`}
                            className="ml-auto flex items-center gap-1 text-[#d4751a] text-xs hover:underline"
                          >
                            Ver detalle <ArrowRight size={11} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Direcciones tab */}
            {tab === 'direcciones' && (
              <DireccionesTab userId={user!.id} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

// ── Componente de Direcciones ──────────────────────────────────────────────
function DireccionesTab({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ label: 'Casa', street: '', city: '', department: '', postalCode: '' });

  const { data: addresses, isLoading } = useQuery({
    queryKey: ['addresses', userId],
    queryFn: () => api.get(`/users/${userId}/addresses`).then((r) => r.data).catch(() => []),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => api.post('/addresses', { ...data, userId }),
    onSuccess: () => { toast.success('Dirección guardada'); queryClient.invalidateQueries({ queryKey: ['addresses'] }); setShowForm(false); resetForm(); },
    onError: () => toast.error('Error al guardar la dirección'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/addresses/${id}`),
    onSuccess: () => { toast.success('Dirección eliminada'); queryClient.invalidateQueries({ queryKey: ['addresses'] }); },
    onError: () => toast.error('Error al eliminar'),
  });

  const resetForm = () => { setForm({ label: 'Casa', street: '', city: '', department: '', postalCode: '' }); setEditId(null); };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); createMutation.mutate(form); };

  const list: any[] = Array.isArray(addresses) ? addresses : (addresses?.data ?? []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-gray-900 dark:text-white font-bold text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>Mis Direcciones</h2>
        <button onClick={() => { setShowForm(!showForm); resetForm(); }}
          className="flex items-center gap-2 bg-[#d4751a]/15 border border-[#d4751a]/30 text-[#d4751a] text-sm font-medium px-4 py-2 rounded-xl hover:bg-[#d4751a]/25 transition-colors">
          {showForm ? <><X size={14} /> Cancelar</> : <><Plus size={14} /> Agregar dirección</>}
        </button>
      </div>

      {/* Formulario */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 dark:bg-[#1a0f07] border border-[#d4751a]/20 rounded-2xl p-6 mb-6 space-y-4">
          <h3 className="text-gray-900 dark:text-white font-semibold text-sm mb-2">Nueva dirección</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-500 dark:text-white/40 text-xs block mb-1">Etiqueta</label>
              <select name="label" value={form.label} onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#d4751a]/60">
                <option>Casa</option><option>Trabajo</option><option>Otro</option>
              </select>
            </div>
            <div>
              <label className="text-gray-500 dark:text-white/40 text-xs block mb-1">Departamento *</label>
              <select name="department" required value={form.department} onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#d4751a]/60">
                <option value="">Selecciona…</option>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-gray-500 dark:text-white/40 text-xs block mb-1">Dirección completa *</label>
            <input type="text" name="street" required value={form.street} onChange={handleChange} placeholder="Calle 45 #23-10, Barrio Centro"
              className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#d4751a]/60" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-500 dark:text-white/40 text-xs block mb-1">Ciudad *</label>
              <input type="text" name="city" required value={form.city} onChange={handleChange} placeholder="Bogotá"
                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#d4751a]/60" />
            </div>
            <div>
              <label className="text-gray-500 dark:text-white/40 text-xs block mb-1">Código postal</label>
              <input type="text" name="postalCode" value={form.postalCode} onChange={handleChange} placeholder="110111"
                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#d4751a]/60" />
            </div>
          </div>
          <button type="submit" disabled={createMutation.isPending}
            className="w-full py-3 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 text-sm">
            {createMutation.isPending ? 'Guardando…' : 'Guardar dirección'}
          </button>
        </form>
      )}

      {/* Lista */}
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />)}</div>
      ) : list.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl">
          <MapPin size={36} className="text-white/15 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-white/50 text-sm">No tienes direcciones guardadas</p>
          <p className="text-gray-400 dark:text-white/30 text-xs mt-1">Agrega una dirección para agilizar tus próximas compras</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((addr: any) => (
            <div key={addr.id} className="flex items-start justify-between bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-[#d4751a] shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 dark:text-white font-medium text-sm">{addr.label}</p>
                  <p className="text-gray-600 dark:text-white/60 text-sm">{addr.street}</p>
                  <p className="text-gray-500 dark:text-white/40 text-xs">{addr.city}, {addr.department} {addr.postalCode && `· ${addr.postalCode}`}</p>
                </div>
              </div>
              <button onClick={() => deleteMutation.mutate(addr.id)} className="text-gray-300 dark:text-white/20 hover:text-red-400 transition-colors ml-4">
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MiCuentaPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#d4751a] border-t-transparent rounded-full animate-spin" />
      </main>
    }>
      <MiCuentaContent />
    </Suspense>
  );
}
