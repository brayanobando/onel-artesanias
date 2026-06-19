'use client';

import { useState } from 'react';
import { SlidersHorizontal, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import type { Category, ProductFilters } from '@/types';
import { cn } from '@/lib/utils';

interface ProductFiltersProps {
  filters: ProductFilters;
  onFiltersChange: (filters: ProductFilters) => void;
  categories: Category[];
}

const TECHNIQUES = [
  'Tejido a mano',
  'Cestería',
  'Talla en madera',
  'Bordado',
  'Macramé',
  'Barro y cerámica',
  'Orfebrería',
];

const SORT_OPTIONS = [
  { value: '', label: 'Más recientes' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'popular', label: 'Más vendidos' },
];

const CATEGORY_COLORS = [
  'bg-amber-500',
  'bg-emerald-500',
  'bg-sky-500',
  'bg-purple-500',
  'bg-rose-500',
  'bg-orange-500',
  'bg-teal-500',
];

export default function ProductFilters({ filters, onFiltersChange, categories }: ProductFiltersProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    category: true,
    price: true,
    technique: false,
    sort: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleCategoryClick = (categoryId: string) => {
    onFiltersChange({
      ...filters,
      categoryId: filters.categoryId === categoryId ? undefined : categoryId,
      page: 1,
    });
  };

  const handlePriceChange = (field: 'minPrice' | 'maxPrice', value: string) => {
    const num = value === '' ? undefined : Number(value);
    onFiltersChange({ ...filters, [field]: num, page: 1 });
  };

  const handleSortChange = (value: string) => {
    onFiltersChange({ ...filters, page: 1 });
  };

  const handleReset = () => {
    onFiltersChange({ page: 1, limit: 12 });
  };

  const hasActiveFilters =
    !!filters.categoryId ||
    !!filters.minPrice ||
    !!filters.maxPrice ||
    !!filters.search;

  // Theme-aware class helpers
  const sectionTitle = 'flex items-center justify-between w-full text-gray-600 dark:text-white/80 text-xs font-semibold tracking-widest uppercase mb-3';
  const divider = 'h-px bg-gray-200 dark:bg-white/5 mb-6';
  const inputBase = 'w-full bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-[#d4751a]/50 placeholder-gray-300 dark:placeholder-white/20';

  return (
    <aside className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-[#d4751a]" />
          <h3 className="text-gray-800 dark:text-white font-semibold text-sm tracking-wider uppercase">Filtros</h3>
          {hasActiveFilters && (
            <span className="bg-[#d4751a] text-gray-900 dark:text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">
              !
            </span>
          )}
        </div>
        {hasActiveFilters && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1 text-gray-400 dark:text-white/40 hover:text-[#d4751a] text-xs transition-colors"
          >
            <RotateCcw size={12} />
            Limpiar
          </button>
        )}
      </div>

      {/* Ordenar por */}
      <div className="mb-6">
        <button onClick={() => toggleSection('sort')} className={sectionTitle}>
          Ordenar por
          {expandedSections.sort ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expandedSections.sort && (
          <select
            className={inputBase + ' cursor-pointer appearance-none'}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className={divider} />

      {/* Categories */}
      <div className="mb-6">
        <button onClick={() => toggleSection('category')} className={sectionTitle}>
          Categoría
          {expandedSections.category ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expandedSections.category && (
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => onFiltersChange({ ...filters, categoryId: undefined, page: 1 })}
                className={cn(
                  'flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm transition-colors',
                  !filters.categoryId
                    ? 'bg-[#d4751a]/15 text-[#d4751a] border border-[#d4751a]/30'
                    : 'text-gray-500 dark:text-white/60 hover:text-gray-800 dark:hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/5',
                )}
              >
                <span className="w-2 h-2 rounded-full bg-[#d4751a] flex-shrink-0" />
                Todas las categorías
              </button>
            </li>
            {categories.map((cat, idx) => (
              <li key={cat.id}>
                <button
                  onClick={() => handleCategoryClick(cat.id)}
                  className={cn(
                    'flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm transition-colors',
                    filters.categoryId === cat.id
                      ? 'bg-[#d4751a]/15 text-[#d4751a] border border-[#d4751a]/30'
                      : 'text-gray-500 dark:text-white/60 hover:text-gray-800 dark:hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/5',
                  )}
                >
                  <span
                    className={cn(
                      'w-2 h-2 rounded-full flex-shrink-0',
                      CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                    )}
                  />
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={divider} />

      {/* Price range */}
      <div className="mb-6">
        <button onClick={() => toggleSection('price')} className={sectionTitle}>
          Rango de precio
          {expandedSections.price ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expandedSections.price && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-gray-400 dark:text-white/40 text-xs mb-1 block">Mínimo (COP)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={filters.minPrice ?? ''}
                  onChange={(e) => handlePriceChange('minPrice', e.target.value)}
                  className={inputBase}
                />
              </div>
              <div className="flex-1">
                <label className="text-gray-400 dark:text-white/40 text-xs mb-1 block">Máximo (COP)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="500000"
                  value={filters.maxPrice ?? ''}
                  onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
                  className={inputBase}
                />
              </div>
            </div>
            {/* Quick price buttons */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '< 50k', max: 50000 },
                { label: '50k–150k', min: 50000, max: 150000 },
                { label: '150k–300k', min: 150000, max: 300000 },
                { label: '> 300k', min: 300000 },
              ].map((range) => (
                <button
                  key={range.label}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      minPrice: range.min,
                      maxPrice: range.max,
                      page: 1,
                    })
                  }
                  className={cn(
                    'text-xs px-2.5 py-1 rounded-full border transition-colors',
                    filters.minPrice === range.min && filters.maxPrice === range.max
                      ? 'border-[#d4751a]/50 bg-[#d4751a]/15 text-[#d4751a]'
                      : 'border-gray-300 dark:border-white/10 text-gray-400 dark:text-white/40 hover:border-gray-400 dark:hover:border-white/25 hover:text-gray-600 dark:hover:text-white/70',
                  )}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={divider} />

      {/* Technique */}
      <div className="mb-6">
        <button onClick={() => toggleSection('technique')} className={sectionTitle}>
          Técnica
          {expandedSections.technique ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expandedSections.technique && (
          <div className="space-y-2">
            {TECHNIQUES.map((tech) => (
              <label key={tech} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  className="sr-only"
                  onChange={(e) => {
                    /* Technique filter handler */
                  }}
                />
                <div
                  className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors',
                    'border-gray-300 dark:border-white/20 group-hover:border-[#d4751a]/50',
                  )}
                >
                  <div className="w-2 h-2 rounded-sm" />
                </div>
                <span className="text-gray-500 dark:text-white/60 text-sm group-hover:text-gray-700 dark:group-hover:text-gray-700 dark:text-white/80 transition-colors">
                  {tech}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Reset button */}
      {hasActiveFilters && (
        <button
          onClick={handleReset}
          className="w-full flex items-center justify-center gap-2 border border-gray-300 dark:border-white/15 hover:border-[#d4751a]/40 text-gray-500 dark:text-white/60 hover:text-[#d4751a] text-xs font-semibold py-2.5 rounded-xl transition-all duration-200"
        >
          <RotateCcw size={13} />
          Limpiar todos los filtros
        </button>
      )}
    </aside>
  );
}
