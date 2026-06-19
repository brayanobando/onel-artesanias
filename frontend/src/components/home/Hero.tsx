'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Hand, BookOpen, Leaf, Scale, ChevronRight } from 'lucide-react';
import type { Product } from '@/types';
import { formatCOP } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';

interface HeroProps {
  featuredProducts: Product[];
}

const CHIPS = [
  { icon: Hand, label: 'Hechas a mano' },
  { icon: BookOpen, label: 'Saber ancestral' },
  { icon: Leaf, label: 'Materiales naturales' },
  { icon: Scale, label: 'Comercio justo' },
];

export default function Hero({ featuredProducts }: HeroProps) {
  const { addItem } = useCartStore();
  const [imgError, setImgError] = useState(false);

  const bgSrc = imgError
    ? 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600'
    : '/images/hero-bg.jpg';

  return (
    <section className="relative min-h-screen flex flex-col">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src={bgSrc}
          alt="Artesanías O'nel"
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
        {/* Gradient overlay: dark on left, transparent on right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0702] via-[#0d0702]/85 to-[#0d0702]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0702] via-transparent to-[#0d0702]/40" />
      </div>

      {/* Hero content */}
      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-28 pb-16">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#d4751a]/15 border border-[#d4751a]/30 rounded-full px-4 py-1.5 mb-6">
              <span className="w-1.5 h-1.5 bg-[#d4751a] rounded-full animate-pulse" />
              <span className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase">
                Pueblo Yanacona · Putumayo, Colombia
              </span>
            </div>

            {/* Heading */}
            <h1
              className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-none mb-4"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              <span className="text-gray-900 dark:text-white block">Artesanías</span>
              <span
                className="block"
                style={{
                  background: 'linear-gradient(135deg, #e63946, #f4a261, #e9c46a, #2a9d8f, #6a0572)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Pueblo Yanacona
              </span>
            </h1>

            {/* Subtitle */}
            <p
              className="text-[#d4751a] text-xl italic mb-4"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Diimas O&apos;nel Majín
            </p>

            {/* Description */}
            <p className="text-white/65 text-base leading-relaxed max-w-lg mb-8">
              Cada pieza cuenta una historia de resistencia, identidad y conexión con la tierra.
              Nuestros artesanos del Pueblo Yanacona transforman materiales naturales en obras
              únicas que llevan el alma de Puerto Caicedo, Putumayo.
            </p>

            {/* Feature chips */}
            <div className="flex flex-wrap gap-2 mb-10">
              {CHIPS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-1.5 bg-white/5 border border-gray-200 dark:border-white/10 rounded-full px-3 py-1.5"
                >
                  <Icon size={13} className="text-[#d4751a]" />
                  <span className="text-gray-700 dark:text-white/80 text-xs font-medium">{label}</span>
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-3">
              <Link
                href="/tienda"
                className="inline-flex items-center gap-2 bg-[#d4751a] hover:bg-[#c06518] text-gray-900 dark:text-white font-semibold px-6 py-3 rounded-full transition-all duration-200 hover:shadow-lg hover:shadow-[#d4751a]/30 hover:-translate-y-0.5"
              >
                Explorar Tienda
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/artesanos"
                className="inline-flex items-center gap-2 border border-white/30 hover:border-[#d4751a]/60 text-gray-900 dark:text-white hover:text-[#d4751a] font-semibold px-6 py-3 rounded-full transition-all duration-200"
              >
                Conocer Artesanos
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products Strip */}
      {featuredProducts.length > 0 && (
        <div className="relative z-10 bg-gradient-to-t from-[#0d0702] to-transparent pb-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-500 dark:text-white/40 text-xs font-semibold tracking-widest uppercase">
                Productos destacados
              </p>
              <Link
                href="/tienda"
                className="text-[#d4751a] text-xs font-semibold hover:underline flex items-center gap-1"
              >
                Ver todos <ChevronRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-8">
              {featuredProducts.slice(0, 3).map((product, i) => (
                <Link
                  key={product.id}
                  href={`/producto/${product.slug}`}
                  className="group relative bg-gray-50 dark:bg-[#1a0f07]/80 backdrop-blur-sm border border-gray-200 dark:border-white/10 hover:border-[#d4751a]/40 rounded-2xl overflow-hidden flex gap-4 p-3 transition-all duration-300"
                >
                  {/* Index number */}
                  <span
                    className="absolute top-3 left-3 text-[10px] font-bold text-gray-300 dark:text-white/20"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  {/* Thumbnail */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-black/30">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🌀</div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <p
                        className="text-gray-900 dark:text-white text-sm font-semibold truncate"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        {product.name}
                      </p>
                      <p className="text-gray-500 dark:text-white/40 text-xs mt-0.5 truncate">
                        {product.artesano?.firstName} {product.artesano?.lastName}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[#d4751a] font-bold text-sm">
                        {formatCOP(product.price)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          addItem(product);
                        }}
                        className="text-[10px] font-bold tracking-widest text-gray-900 dark:text-white bg-[#d4751a]/20 hover:bg-[#d4751a] border border-[#d4751a]/40 px-2.5 py-1 rounded-full transition-all duration-200"
                      >
                        AÑADIR
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
