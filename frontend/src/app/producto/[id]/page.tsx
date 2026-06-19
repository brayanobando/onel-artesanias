'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ChevronRight,
  Star,
  ShoppingCart,
  Plus,
  Minus,
  Package,
  MapPin,
  Scissors,
  Gem,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
} from 'lucide-react';
import { productsApi } from '@/lib/api';
import { useCartStore } from '@/store/cartStore';
import { formatCOP, formatDate, cn } from '@/lib/utils';
import type { Product } from '@/types';
import ProductCard from '@/components/products/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addItem } = useCartStore();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsApi.getBySlug(id).then((r) => r.data as Product),
    enabled: !!id,
  });

  const { data: relatedData } = useQuery({
    queryKey: ['products', 'related', product?.categoryId],
    queryFn: () =>
      productsApi
        .getAll({ categoryId: product!.categoryId, limit: 4 })
        .then((r) => (r.data?.data as Product[]).filter((p) => p.id !== product!.id)),
    enabled: !!product?.categoryId,
  });

  const relatedProducts = relatedData || [];

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen pt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="aspect-square bg-white/5 rounded-2xl" />
              <div className="space-y-4">
                <div className="h-8 bg-white/5 rounded-xl w-3/4" />
                <div className="h-4 bg-white/5 rounded-xl w-1/2" />
                <div className="h-10 bg-white/5 rounded-xl w-1/3" />
                <div className="h-24 bg-white/5 rounded-xl" />
                <div className="h-12 bg-white/5 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isError || !product) {
    return (
      <main className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 dark:text-white/40 text-6xl mb-4">404</p>
          <p className="text-gray-900 dark:text-white font-bold text-xl mb-4">Producto no encontrado</p>
          <Link href="/tienda" className="text-[#d4751a] hover:underline">
            Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  const images = product.images?.length ? product.images : [''];
  const avgRating =
    product.reviews?.length
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
      : 0;

  return (
    <main className="min-h-screen pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-white/40 mb-8 flex-wrap">
          <Link href="/" className="hover:text-gray-600 dark:text-white/60 transition-colors">Inicio</Link>
          <ChevronRight size={12} />
          <Link href="/tienda" className="hover:text-gray-600 dark:text-white/60 transition-colors">Tienda</Link>
          <ChevronRight size={12} />
          {product.category && (
            <>
              <Link
                href={`/tienda?categoryId=${product.categoryId}`}
                className="hover:text-gray-600 dark:text-white/60 transition-colors"
              >
                {product.category.name}
              </Link>
              <ChevronRight size={12} />
            </>
          )}
          <span className="text-gray-600 dark:text-white/60 truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Main product section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          {/* Image gallery */}
          <div className="space-y-3">
            {/* Main image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10">
              {images[selectedImage] ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-8xl opacity-20">🌀</span>
                </div>
              )}

              {/* Nav arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedImage((p) => (p - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center text-gray-900 dark:text-white hover:border-[#d4751a]/50 transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setSelectedImage((p) => (p + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center text-gray-900 dark:text-white hover:border-[#d4751a]/50 transition-colors"
                  >
                    <ChevronRightIcon size={16} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={cn(
                      'flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all',
                      idx === selectedImage ? 'border-[#d4751a]' : 'border-gray-200 dark:border-white/10 hover:border-white/30',
                    )}
                  >
                    {img ? (
                      <img src={img} alt={`Vista ${idx + 1}`} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-50 dark:bg-[#1a0f07] flex items-center justify-center text-xl">🌀</div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="flex flex-col">
            {/* Category badge */}
            {product.category && (
              <Link
                href={`/tienda?categoryId=${product.categoryId}`}
                className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-3 hover:underline w-fit"
              >
                {product.category.name}
              </Link>
            )}

            {/* Name */}
            <h1
              className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold leading-tight mb-2"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {product.name}
            </h1>

            {/* Artisan */}
            <p className="text-gray-500 dark:text-white/50 text-sm mb-4">
              Por{' '}
              <Link href={`/artesanos/${product.artesanoId}`} className="text-[#d4751a] hover:underline">
                {product.artesano?.firstName} {product.artesano?.lastName}
              </Link>
            </p>

            {/* Rating */}
            {product.reviews && product.reviews.length > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      className={s <= Math.round(avgRating) ? 'text-[#d4751a] fill-[#d4751a]' : 'text-gray-300 dark:text-white/20'}
                    />
                  ))}
                </div>
                <span className="text-gray-500 dark:text-white/40 text-xs">
                  {avgRating.toFixed(1)} ({product.reviews.length} reseñas)
                </span>
              </div>
            )}

            {/* Price */}
            <div className="mb-6">
              <span className="text-[#d4751a] text-4xl font-bold">
                {formatCOP(product.price)}
              </span>
            </div>

            {/* Description */}
            <p className="text-gray-600 dark:text-white/60 text-sm leading-relaxed mb-6">{product.description}</p>

            {/* Details */}
            <div className="space-y-2 mb-6">
              {product.materials?.length > 0 && (
                <div className="flex items-start gap-2">
                  <Gem size={14} className="text-[#d4751a] mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-gray-500 dark:text-white/40 text-xs">Materiales: </span>
                    <span className="text-white/70 text-xs">{product.materials.join(', ')}</span>
                  </div>
                </div>
              )}
              {product.technique && (
                <div className="flex items-center gap-2">
                  <Scissors size={14} className="text-[#d4751a] flex-shrink-0" />
                  <div>
                    <span className="text-gray-500 dark:text-white/40 text-xs">Técnica: </span>
                    <span className="text-white/70 text-xs">{product.technique}</span>
                  </div>
                </div>
              )}
              {product.origin && (
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-[#d4751a] flex-shrink-0" />
                  <div>
                    <span className="text-gray-500 dark:text-white/40 text-xs">Origen: </span>
                    <span className="text-white/70 text-xs">{product.origin}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <Package size={14} className={product.stock > 0 ? 'text-green-400' : 'text-red-400'} />
              <span className={`text-xs font-medium ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {product.stock > 0 ? `${product.stock} unidades disponibles` : 'Sin stock'}
              </span>
            </div>

            {/* Quantity + Add to cart */}
            {product.stock > 0 && (
              <div className="flex gap-3 mb-4">
                {/* Quantity */}
                <div className="flex items-center border border-gray-200 dark:border-white/15 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-3 text-gray-600 dark:text-white/60 hover:text-gray-900 dark:text-white hover:bg-white/5 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-4 text-gray-900 dark:text-white font-medium text-sm min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="px-3 py-3 text-gray-600 dark:text-white/60 hover:text-gray-900 dark:text-white hover:bg-white/5 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Add to cart */}
                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-[#d4751a]/20 hover:shadow-[#d4751a]/40"
                >
                  <ShoppingCart size={16} />
                  Añadir al carrito
                </button>
              </div>
            )}

            <Link
              href="/checkout"
              className="flex items-center justify-center border border-[#d4751a]/30 hover:border-[#d4751a]/60 text-[#d4751a] font-semibold py-3 rounded-xl text-sm transition-colors"
            >
              Comprar ahora
            </Link>
          </div>
        </div>

        {/* Reviews section */}
        {product.reviews && product.reviews.length > 0 && (
          <section className="mb-20">
            <h2
              className="text-gray-900 dark:text-white text-2xl font-bold mb-6"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Reseñas ({product.reviews.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {product.reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-xl p-5"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#d4751a]/20 border border-[#d4751a]/30 flex items-center justify-center">
                        <span className="text-[#d4751a] text-sm font-bold">
                          {review.user.firstName[0]}
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-900 dark:text-white text-sm font-medium">
                          {review.user.firstName} {review.user.lastName}
                        </p>
                        <p className="text-gray-400 dark:text-white/30 text-xs">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          className={s <= review.rating ? 'text-[#d4751a] fill-[#d4751a]' : 'text-gray-300 dark:text-white/20'}
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-gray-600 dark:text-white/60 text-sm leading-relaxed">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <section>
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-1">
                  También te puede gustar
                </p>
                <h2
                  className="text-gray-900 dark:text-white text-2xl font-bold"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Productos relacionados
                </h2>
              </div>
              <Link href={`/tienda?categoryId=${product.categoryId}`} className="text-[#d4751a] text-sm hover:underline">
                Ver más
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
