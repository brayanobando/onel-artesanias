'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowRight, Hand, Star, Truck, Shield, RefreshCw, Leaf } from 'lucide-react';
import Hero from '@/components/home/Hero';
import ProductCard from '@/components/products/ProductCard';
import { productsApi, categoriesApi } from '@/lib/api';
import type { Product, Category } from '@/types';
import { useState } from 'react';
import toast from 'react-hot-toast';

const FEATURES = [
  {
    icon: Hand,
    title: 'Hechas a Mano',
    desc: 'Cada pieza es única, creada con técnicas ancestrales transmitidas por generaciones del Pueblo Yanacona.',
  },
  {
    icon: Leaf,
    title: 'Materiales Naturales',
    desc: 'Usamos fique, caña flecha, chaquira y semillas nativas de la región amazónica de Putumayo.',
  },
  {
    icon: Shield,
    title: 'Comercio Justo',
    desc: 'Precio justo directo al artesano. Sin intermediarios, tu compra apoya directamente la familia creadora.',
  },
  {
    icon: Star,
    title: 'Saber Ancestral',
    desc: 'Arte que conecta con siglos de historia Yanacona, identidad viva de Colombia.',
  },
];

const CATEGORY_COLORS = [
  'from-amber-900/50 to-amber-800/20',
  'from-emerald-900/50 to-emerald-800/20',
  'from-sky-900/50 to-sky-800/20',
  'from-purple-900/50 to-purple-800/20',
  'from-rose-900/50 to-rose-800/20',
  'from-orange-900/50 to-orange-800/20',
];

export default function HomePage() {
  const [email, setEmail] = useState('');

  const { data: featuredData } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productsApi.getFeatured().then((r) => r.data as Product[]),
    staleTime: 5 * 60 * 1000,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data as Category[]),
    staleTime: 10 * 60 * 1000,
  });

  const { data: newArrivalsData } = useQuery({
    queryKey: ['products', 'new-arrivals'],
    queryFn: () =>
      productsApi.getAll({ limit: 8, page: 1 }).then((r) => r.data?.data as Product[]),
    staleTime: 5 * 60 * 1000,
  });

  const featuredProducts = featuredData || [];
  const categories = categoriesData || [];
  const newArrivals = newArrivalsData || [];

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      toast.success('¡Te has suscrito! Recibirás novedades de O\'nel.');
      setEmail('');
    }
  };

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <Hero featuredProducts={featuredProducts} />

      {/* Categories section */}
      {categories.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-2">
                  Explora
                </p>
                <h2
                  className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Categorías
                </h2>
              </div>
              <Link
                href="/tienda"
                className="flex items-center gap-2 text-[#d4751a] text-sm font-semibold hover:underline"
              >
                Ver tienda <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {categories.slice(0, 6).map((cat, idx) => (
                <Link
                  key={cat.id}
                  href={`/tienda?categoryId=${cat.id}`}
                  className={`group relative bg-gradient-to-br ${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} border border-gray-200 dark:border-white/8 hover:border-[#d4751a]/40 rounded-2xl p-5 text-center transition-all duration-300 hover:-translate-y-1`}
                >
                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-12 h-12 rounded-xl object-cover mx-auto mb-3 opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                  )}
                  <p className="text-gray-900 dark:text-white text-sm font-semibold">{cat.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-y border-gray-100 dark:border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-2">
              Por qué elegirnos
            </p>
            <h2
              className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Arte con propósito
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-2xl p-6 hover:border-[#d4751a]/30 transition-colors group"
              >
                <div className="w-12 h-12 rounded-xl bg-[#d4751a]/10 border border-[#d4751a]/20 flex items-center justify-center mb-4 group-hover:bg-[#d4751a]/20 transition-colors">
                  <f.icon size={22} className="text-[#d4751a]" />
                </div>
                <h3
                  className="text-gray-900 dark:text-white font-bold text-lg mb-2"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {f.title}
                </h3>
                <p className="text-gray-500 dark:text-white/50 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-2">
                  Recién llegados
                </p>
                <h2
                  className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Nuevas Artesanías
                </h2>
              </div>
              <Link
                href="/tienda"
                className="flex items-center gap-2 text-[#d4751a] text-sm font-semibold hover:underline"
              >
                Ver todos <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {newArrivals.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div
            className="relative overflow-hidden rounded-3xl border border-[#d4751a]/20 p-10 sm:p-16 text-center"
            style={{
              background:
                'linear-gradient(135deg, rgba(212,117,26,0.15) 0%, rgba(13,7,2,0) 60%), #130b05',
            }}
          >
            {/* Decorative gradient blobs */}
            <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#d4751a]/5 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-[#d4751a]/5 blur-3xl pointer-events-none" />

            <span className="text-5xl block mb-4">🌀</span>
            <h2
              className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold mb-4"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Únete a la comunidad O&apos;nel
            </h2>
            <p className="text-gray-500 dark:text-white/50 text-base max-w-md mx-auto mb-8">
              Recibe en tu correo nuevas colecciones, historias de nuestros artesanos y ofertas
              exclusivas directo desde Putumayo.
            </p>

            <form
              onSubmit={handleNewsletter}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                required
                className="flex-1 border border-gray-200 dark:border-white/15 focus:border-[#d4751a]/50 rounded-full px-5 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#d4751a] hover:bg-[#c06518] text-gray-900 dark:text-white font-bold px-6 py-3 rounded-full text-sm transition-colors whitespace-nowrap"
              >
                Suscribirme
              </button>
            </form>

            <p className="text-gray-300 dark:text-white/20 text-xs mt-4">
              Sin spam. Puedes darte de baja cuando quieras.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
