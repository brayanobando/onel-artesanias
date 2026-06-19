'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ChevronRight, LayoutGrid } from 'lucide-react';
import ProductFilters from '@/components/products/ProductFilters';
import ProductGrid from '@/components/products/ProductGrid';
import { productsApi, categoriesApi } from '@/lib/api';
import type { Category, PaginatedResponse, Product, ProductFilters as Filters } from '@/types';

// ── Inner component that uses useSearchParams ─────────────────────────────
function TiendaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<Filters>({
    page: Number(searchParams.get('page')) || 1,
    limit: 12,
    categoryId: searchParams.get('categoryId') || undefined,
    search: searchParams.get('search') || undefined,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
  });

  // Sync URL with filters
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.page && filters.page > 1) params.set('page', String(filters.page));
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    if (filters.search) params.set('search', filters.search);
    if (filters.minPrice) params.set('minPrice', String(filters.minPrice));
    if (filters.maxPrice) params.set('maxPrice', String(filters.maxPrice));
    const qs = params.toString();
    router.replace(qs ? `/tienda?${qs}` : '/tienda', { scroll: false });
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () =>
      productsApi.getAll(filters).then((r) => r.data as PaginatedResponse<Product>),
    staleTime: 2 * 60 * 1000,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data as Category[]),
    staleTime: 10 * 60 * 1000,
  });

  const products = productsData?.data || [];
  const total = productsData?.total || 0;
  const totalPages = productsData?.totalPages || 1;
  const categories = categoriesData || [];

  const handleFiltersChange = (newFilters: Filters) => {
    setFilters({ ...newFilters, page: 1, limit: 12 });
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeCategoryName = categories.find((c) => c.id === filters.categoryId)?.name;

  return (
    <main className="min-h-screen pt-24" style={{ backgroundColor: 'rgb(var(--background))' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-white/40 mb-8">
          <Link href="/" className="hover:text-[#d4751a] transition-colors">
            Inicio
          </Link>
          <ChevronRight size={12} />
          <span className="text-gray-600 dark:text-white/60">Tienda</span>
          {activeCategoryName && (
            <>
              <ChevronRight size={12} />
              <span className="text-[#d4751a]">{activeCategoryName}</span>
            </>
          )}
        </nav>

        {/* Page header */}
        <div className="mb-8">
          <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-1">
            Artesanías O&apos;nel
          </p>
          <h1
            className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {activeCategoryName || 'Tienda'}
          </h1>
          {!isLoading && (
            <p className="text-gray-400 dark:text-white/40 text-sm mt-2">
              {total} {total === 1 ? 'producto encontrado' : 'productos encontrados'}
              {filters.search && ` para "${filters.search}"`}
            </p>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar filters */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <div className="sticky top-24">
              <ProductFilters
                filters={filters}
                onFiltersChange={handleFiltersChange}
                categories={categories}
              />
            </div>
          </aside>

          {/* Product grid */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-400 dark:text-white/30 text-xs">
                Página {filters.page} de {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <LayoutGrid size={16} className="text-[#d4751a]" />
              </div>
            </div>

            <ProductGrid
              products={products}
              isLoading={isLoading}
              totalPages={totalPages}
              currentPage={filters.page || 1}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

// ── Skeleton mientras carga ───────────────────────────────────────────────
function TiendaSkeleton() {
  return (
    <main className="min-h-screen pt-24" style={{ backgroundColor: 'rgb(var(--background))' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="h-4 w-48 bg-gray-200 dark:bg-white/5 rounded animate-pulse mb-8" />
        <div className="h-10 w-64 bg-gray-200 dark:bg-white/5 rounded animate-pulse mb-8" />
        <div className="flex gap-8">
          <div className="w-64 h-96 bg-gray-200 dark:bg-white/5 rounded-2xl animate-pulse flex-shrink-0 hidden lg:block" />
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 bg-gray-200 dark:bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

// ── Page export — wraps in Suspense (required by Next.js 15) ──────────────
export default function TiendaPage() {
  return (
    <Suspense fallback={<TiendaSkeleton />}>
      <TiendaContent />
    </Suspense>
  );
}
