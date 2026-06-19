'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Search, Package, Users } from 'lucide-react';
import { api } from '@/lib/api';

interface Artesano {
  id: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  phone: string | null;
  createdAt: string;
  _count: { products: number };
}

async function fetchArtesanos(search: string) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  params.set('limit', '20');
  const res = await api.get(`/artesanos?${params}`);
  return res.data;
}

export default function ArtesanosPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['artesanos', debouncedSearch],
    queryFn: () => fetchArtesanos(debouncedSearch),
  });

  const handleSearch = (value: string) => {
    setSearch(value);
    clearTimeout((window as any).__artSearchTimer);
    (window as any).__artSearchTimer = setTimeout(() => setDebouncedSearch(value), 350);
  };

  const artesanos: Artesano[] = data?.data ?? [];

  return (
    <main className="min-h-screen pt-24 pb-16">
      {/* Hero section */}
      <section className="relative py-16 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#d4751a]/8 to-transparent pointer-events-none" />
        <div className="relative max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Users className="text-[#d4751a]" size={28} />
            <span className="text-[#d4751a] text-sm font-semibold tracking-widest uppercase">
              Pueblo Yanacona
            </span>
          </div>
          <h1
            className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Nuestros Artesanos
          </h1>
          <p className="text-gray-600 dark:text-white/60 text-lg max-w-xl mx-auto">
            Conoce a los maestros artesanos del Putumayo que preservan las técnicas
            ancestrales del Pueblo Yanacona.
          </p>
        </div>
      </section>

      {/* Search */}
      <div className="max-w-6xl mx-auto px-4 mb-10">
        <div className="relative max-w-md mx-auto">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" />
          <input
            type="text"
            placeholder="Buscar artesano…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto px-4">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square rounded-2xl bg-white/5 mb-3" />
                <div className="h-4 bg-white/5 rounded mb-2 w-3/4 mx-auto" />
                <div className="h-3 bg-white/5 rounded w-1/2 mx-auto" />
              </div>
            ))}
          </div>
        ) : artesanos.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-5xl mb-4 block">🌀</span>
            <p className="text-gray-500 dark:text-white/50 text-lg">No se encontraron artesanos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {artesanos.map((artesano) => (
              <Link
                key={artesano.id}
                href={`/artesanos/${artesano.id}`}
                className="group flex flex-col items-center text-center p-6 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 hover:border-[#d4751a]/40 rounded-2xl transition-all duration-300 hover:shadow-xl hover:shadow-[#d4751a]/10 hover:-translate-y-1"
              >
                {/* Avatar */}
                <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4 ring-2 ring-white/10 group-hover:ring-[#d4751a]/40 transition-all">
                  {artesano.avatar ? (
                    <img
                      src={artesano.avatar}
                      alt={`${artesano.firstName} ${artesano.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#d4751a]/30 to-[#1a0f07] flex items-center justify-center">
                      <span className="text-3xl font-bold text-[#d4751a]/80">
                        {artesano.firstName[0]}
                      </span>
                    </div>
                  )}
                </div>

                {/* Name */}
                <h3
                  className="text-gray-900 dark:text-white font-semibold text-base group-hover:text-[#d4751a] transition-colors mb-1"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {artesano.firstName} {artesano.lastName}
                </h3>

                {/* Product count */}
                <div className="flex items-center gap-1.5 text-gray-500 dark:text-white/40 text-xs">
                  <Package size={12} />
                  <span>{artesano._count.products} productos</span>
                </div>

                <span className="mt-3 text-[#d4751a] text-xs font-semibold tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                  Ver perfil →
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* CTA unirse */}
      <section className="max-w-3xl mx-auto px-4 mt-20 text-center">
        <div className="bg-gradient-to-br from-[#d4751a]/10 to-transparent border border-[#d4751a]/20 rounded-3xl p-10">
          <span className="text-4xl mb-4 block">🎨</span>
          <h2
            className="text-2xl font-bold text-gray-900 dark:text-white mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            ¿Eres artesano del Putumayo?
          </h2>
          <p className="text-gray-600 dark:text-white/60 mb-6">
            Únete a la comunidad O'nel y lleva tus creaciones a todo Colombia.
          </p>
          <Link
            href="/artesanos/unete"
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
          >
            Conviértete en artesano
          </Link>
        </div>
      </section>
    </main>
  );
}
