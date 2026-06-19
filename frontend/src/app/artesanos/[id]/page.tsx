'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft, Package, Phone, Calendar } from 'lucide-react';
import { api } from '@/lib/api';
import ProductCard from '@/components/products/ProductCard';

async function fetchArtesano(id: string) {
  const res = await api.get(`/artesanos/${id}`);
  return res.data;
}

async function fetchProductos(artesanoId: string) {
  const res = await api.get(`/products?artesanoId=${artesanoId}&limit=20`);
  return res.data;
}

export default function ArtesanoPerfilPage() {
  const { id } = useParams<{ id: string }>();

  const { data: artesano, isLoading: loadingArt, isError } = useQuery({
    queryKey: ['artesano', id],
    queryFn: () => fetchArtesano(id),
    enabled: !!id,
  });

  const { data: productosData, isLoading: loadingProds } = useQuery({
    queryKey: ['artesano-productos', id],
    queryFn: () => fetchProductos(id),
    enabled: !!id,
  });

  const productos = productosData?.data ?? [];

  if (loadingArt) {
    return (
      <main className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-white/5 animate-pulse mx-auto mb-4" />
          <div className="h-6 w-40 bg-white/5 animate-pulse rounded mx-auto mb-2" />
          <div className="h-4 w-24 bg-white/5 animate-pulse rounded mx-auto" />
        </div>
      </main>
    );
  }

  if (isError || !artesano) {
    return (
      <main className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <div className="text-center">
          <span className="text-5xl mb-4 block">😔</span>
          <h1 className="text-gray-900 dark:text-white text-2xl font-bold mb-2">Artesano no encontrado</h1>
          <p className="text-gray-500 dark:text-white/50 mb-6">Este perfil no existe o no está disponible.</p>
          <Link
            href="/artesanos"
            className="text-[#d4751a] hover:underline flex items-center gap-2 justify-center"
          >
            <ArrowLeft size={16} /> Ver todos los artesanos
          </Link>
        </div>
      </main>
    );
  }

  const joinDate = new Date(artesano.createdAt).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
  });

  return (
    <main className="min-h-screen pt-24 pb-16">
      {/* Back link */}
      <div className="max-w-6xl mx-auto px-4 mb-8">
        <Link
          href="/artesanos"
          className="inline-flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm"
        >
          <ArrowLeft size={16} /> Todos los artesanos
        </Link>
      </div>

      {/* Profile header */}
      <section className="max-w-6xl mx-auto px-4 mb-14">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-3xl p-8">
          {/* Avatar */}
          <div className="shrink-0">
            <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-[#d4751a]/30">
              {artesano.avatar ? (
                <img
                  src={artesano.avatar}
                  alt={`${artesano.firstName} ${artesano.lastName}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#d4751a]/30 to-[#1a0f07] flex items-center justify-center">
                  <span className="text-5xl font-bold text-[#d4751a]/80">
                    {artesano.firstName[0]}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left">
            <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-1">
              Artesano del Pueblo Yanacona
            </p>
            <h1
              className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {artesano.firstName} {artesano.lastName}
            </h1>

            <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
              <div className="flex items-center gap-2 text-gray-500 dark:text-white/50 text-sm">
                <Package size={15} className="text-[#d4751a]" />
                <span>{artesano._count?.products ?? productos.length} productos</span>
              </div>
              {artesano.phone && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-white/50 text-sm">
                  <Phone size={15} className="text-[#d4751a]" />
                  <span>{artesano.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-500 dark:text-white/50 text-sm">
                <Calendar size={15} className="text-[#d4751a]" />
                <span>Miembro desde {joinDate}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-6xl mx-auto px-4">
        <h2
          className="text-2xl font-bold text-gray-900 dark:text-white mb-8"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Creaciones de {artesano.firstName}
        </h2>

        {loadingProds ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square rounded-2xl bg-white/5 mb-3" />
                <div className="h-4 bg-white/5 rounded mb-2" />
                <div className="h-3 bg-white/5 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : productos.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-4xl mb-3 block">🧺</span>
            <p className="text-gray-500 dark:text-white/40">Este artesano aún no tiene productos publicados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {productos.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
