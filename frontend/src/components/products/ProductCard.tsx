'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingCart, Package } from 'lucide-react';
import type { Product } from '@/types';
import { formatCOP, cn } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';

interface ProductCardProps {
  product: Product;
  index?: number;
  showIndex?: boolean;
}

/** Maps category slugs / names to a pill color class */
function getCategoryBadgeStyle(categoryName?: string): string {
  if (!categoryName) return 'badge-default';
  const name = categoryName.toUpperCase();
  if (name.includes('TEJIDO'))    return 'badge-tejidos';
  if (name.includes('CERÁM'))     return 'badge-ceramica';
  if (name.includes('TALLA'))     return 'badge-tallas';
  if (name.includes('BISUTER'))   return 'badge-bisuteria';
  if (name.includes('PINTURA'))   return 'badge-pinturas';
  if (name.includes('BORDADO'))   return 'badge-bordados';
  return 'badge-default';
}

export default function ProductCard({ product, index = 0, showIndex = false }: ProductCardProps) {
  const { addItem } = useCartStore();
  const [wished, setWished] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    setWished(!wished);
  };

  const categoryBadge = getCategoryBadgeStyle(product.category?.name);

  return (
    <Link href={`/producto/${product.slug}`} className="group block">
      {/* Card — white in light mode, dark in dark mode */}
      <div className="relative bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 hover:border-[#d4751a]/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-[#d4751a]/10 dark:hover:shadow-[#d4751a]/10 hover:-translate-y-1">

        {/* ── Image container ─────────────────────────────────── */}
        <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-[#0d0702]">
          {!imgError && product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-[#1a0f07] dark:to-[#0d0702]">
              <span className="text-5xl opacity-30">🌀</span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Category badge */}
          {product.category?.name && (
            <div className="absolute top-3 left-3">
              <span className={cn('text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full', categoryBadge)}>
                {product.category.name}
              </span>
            </div>
          )}

          {/* Index badge (when showIndex, replaces category badge position) */}
          {showIndex && !product.category?.name && (
            <div className="absolute top-3 left-3">
              <span
                className="text-xs font-bold text-gray-400 dark:text-white/30"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
          )}

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200',
              wished
                ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                : 'bg-black/20 border border-gray-200 dark:border-white/20 text-white/70 hover:border-red-400/50 hover:text-red-400',
            )}
          >
            <Heart size={14} fill={wished ? 'currentColor' : 'none'} />
          </button>

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white/90 text-sm font-semibold bg-black/50 px-3 py-1 rounded-full">
                Agotado
              </span>
            </div>
          )}
        </div>

        {/* ── Card body ───────────────────────────────────────── */}
        <div className="p-4">
          {/* Product name */}
          <h3
            className="text-gray-900 dark:text-white font-semibold text-base leading-snug line-clamp-2 mb-1 group-hover:text-[#d4751a] transition-colors"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {product.name}
          </h3>

          {/* Artisan name */}
          <p className="text-[#d4751a] text-xs font-medium mb-3">
            {product.artesano?.firstName} {product.artesano?.lastName}
          </p>

          {/* Price + stock */}
          <div className="flex items-end justify-between mb-3">
            <span className="text-[#d4751a] text-xl font-bold">
              {formatCOP(product.price)}
            </span>
            <div className="flex items-center gap-1">
              <Package size={12} className="text-gray-400 dark:text-white/30" />
              <span className="text-gray-400 dark:text-white/30 text-xs">{product.stock} uds.</span>
            </div>
          </div>

          {/* Add to cart — orange → teal gradient */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs tracking-widest transition-all duration-200',
              product.stock > 0
                ? 'text-gray-900 dark:text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                : 'bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-white/30 cursor-not-allowed',
            )}
            style={
              product.stock > 0
                ? {
                    background: 'linear-gradient(135deg, #d4751a 0%, #2a9d8f 100%)',
                    boxShadow: '0 4px 14px rgba(212,117,26,0.25)',
                  }
                : undefined
            }
            onMouseEnter={(e) => {
              if (product.stock > 0) {
                (e.currentTarget as HTMLButtonElement).style.background =
                  'linear-gradient(135deg, #e89b3a 0%, #34b8a8 100%)';
              }
            }}
            onMouseLeave={(e) => {
              if (product.stock > 0) {
                (e.currentTarget as HTMLButtonElement).style.background =
                  'linear-gradient(135deg, #d4751a 0%, #2a9d8f 100%)';
              }
            }}
          >
            <ShoppingCart size={14} />
            COMPRAR
          </button>
        </div>
      </div>
    </Link>
  );
}
