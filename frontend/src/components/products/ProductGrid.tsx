'use client';

import { ChevronLeft, ChevronRight, Package } from 'lucide-react';
import type { Product } from '@/types';
import ProductCard from './ProductCard';
import { cn } from '@/lib/utils';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  totalPages?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-[#130b05] border border-gray-100 dark:border-white/5 rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-square bg-white/5" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-white/5 rounded-lg w-3/4" />
        <div className="h-3 bg-white/5 rounded-lg w-1/2" />
        <div className="h-6 bg-white/5 rounded-lg w-2/5" />
        <div className="h-10 bg-white/5 rounded-xl" />
      </div>
    </div>
  );
}

export default function ProductGrid({
  products,
  isLoading = false,
  totalPages = 1,
  currentPage = 1,
  onPageChange,
}: ProductGridProps) {
  if (isLoading) {
    return (
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
          {Array.from({ length: 12 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!isLoading && products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-24 h-24 rounded-full bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 flex items-center justify-center mb-6">
          <Package size={36} className="text-gray-300 dark:text-white/20" />
        </div>
        <h3
          className="text-gray-900 dark:text-white text-xl font-bold mb-2"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          No encontramos productos
        </h3>
        <p className="text-gray-500 dark:text-white/40 text-sm max-w-xs">
          Intenta ajustar los filtros o buscar con otras palabras clave.
        </p>
      </div>
    );
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const visiblePages = pages.filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2,
  );

  return (
    <div>
      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
        {products.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} showIndex={false} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-center gap-2 mt-12">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded-xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/60 hover:border-[#d4751a]/50 hover:text-[#d4751a] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={18} />
          </button>

          {visiblePages.map((page, idx) => {
            const prevPage = visiblePages[idx - 1];
            const showEllipsis = prevPage && page - prevPage > 1;
            return (
              <div key={page} className="flex items-center gap-2">
                {showEllipsis && (
                  <span className="text-gray-400 dark:text-white/30 text-sm px-1">…</span>
                )}
                <button
                  onClick={() => onPageChange(page)}
                  className={cn(
                    'w-9 h-9 rounded-xl text-sm font-medium transition-all duration-200',
                    page === currentPage
                      ? 'bg-[#d4751a] text-gray-900 dark:text-white shadow-lg shadow-[#d4751a]/30'
                      : 'border border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/60 hover:border-[#d4751a]/40 hover:text-gray-900 dark:text-white',
                  )}
                >
                  {page}
                </button>
              </div>
            );
          })}

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded-xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/60 hover:border-[#d4751a]/50 hover:text-[#d4751a] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
