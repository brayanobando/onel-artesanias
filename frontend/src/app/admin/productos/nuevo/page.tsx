'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, X, Upload } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

async function fetchCategories() {
  const res = await api.get('/categories');
  return res.data;
}

export default function NuevoProductoPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    categoryId: '',
    technique: '',
    origin: '',
    materials: [] as string[],
    images: [] as string[],
  });
  const [materialInput, setMaterialInput] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login?redirect=/admin/productos/nuevo');
      return;
    }
    if (user?.role !== 'ADMIN' && user?.role !== 'ARTESANO') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const addMaterial = () => {
    const m = materialInput.trim();
    if (m && !form.materials.includes(m)) {
      setForm((prev) => ({ ...prev, materials: [...prev.materials, m] }));
    }
    setMaterialInput('');
  };

  const removeMaterial = (m: string) =>
    setForm((prev) => ({ ...prev, materials: prev.materials.filter((x) => x !== m) }));

  const addImage = () => {
    const url = imageInput.trim();
    if (url && !form.images.includes(url)) {
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    }
    setImageInput('');
  };

  const removeImage = (url: string) =>
    setForm((prev) => ({ ...prev, images: prev.images.filter((x) => x !== url) }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/products', {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock, 10),
      });
      router.push('/admin');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Error al crear el producto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4">
        {/* Back */}
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm mb-8"
        >
          <ArrowLeft size={16} /> Panel de administración
        </Link>

        <h1
          className="text-3xl font-bold text-gray-900 dark:text-white mb-8"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Nuevo producto
        </h1>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nombre */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Nombre del producto *</label>
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Ej. Bolso Tejido Yanacona"
              className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Descripción *</label>
            <textarea
              name="description"
              required
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe el producto, su historia y técnica…"
              className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors resize-none"
            />
          </div>

          {/* Precio y Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Precio (COP) *</label>
              <input
                type="number"
                name="price"
                required
                min="0"
                value={form.price}
                onChange={handleChange}
                placeholder="120000"
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Stock *</label>
              <input
                type="number"
                name="stock"
                required
                min="0"
                value={form.stock}
                onChange={handleChange}
                placeholder="10"
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
          </div>

          {/* Categoría */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Categoría *</label>
            <select
              name="categoryId"
              required
              value={form.categoryId}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-[#d4751a]/60 transition-colors"
            >
              <option value="">Selecciona una categoría…</option>
              {(categories?.data ?? categories ?? []).map((cat: any) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Técnica y Origen */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Técnica</label>
              <input
                type="text"
                name="technique"
                value={form.technique}
                onChange={handleChange}
                placeholder="Ej. Tejido en telar de cintura"
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Origen</label>
              <input
                type="text"
                name="origin"
                value={form.origin}
                onChange={handleChange}
                placeholder="Ej. Puerto Caicedo, Putumayo"
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
          </div>

          {/* Materiales */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Materiales</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={materialInput}
                onChange={(e) => setMaterialInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMaterial())}
                placeholder="Ej. Lana virgen"
                className="flex-1 px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
              <button
                type="button"
                onClick={addMaterial}
                className="px-4 py-3 bg-[#d4751a]/20 border border-[#d4751a]/40 rounded-xl text-[#d4751a] hover:bg-[#d4751a]/30 transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
            {form.materials.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.materials.map((m) => (
                  <span
                    key={m}
                    className="flex items-center gap-1.5 px-3 py-1 bg-[#d4751a]/15 border border-[#d4751a]/30 rounded-full text-[#d4751a] text-xs"
                  >
                    {m}
                    <button type="button" onClick={() => removeMaterial(m)}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Imágenes (URLs) */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">
              URLs de imágenes
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="url"
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImage())}
                placeholder="https://…"
                className="flex-1 px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
              <button
                type="button"
                onClick={addImage}
                className="px-4 py-3 bg-[#d4751a]/20 border border-[#d4751a]/40 rounded-xl text-[#d4751a] hover:bg-[#d4751a]/30 transition-colors"
              >
                <Upload size={18} />
              </button>
            </div>
            {form.images.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {form.images.map((url) => (
                  <div key={url} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-white/10">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/70 rounded-full flex items-center justify-center text-gray-900 dark:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-2">
            <Link
              href="/admin"
              className="flex-1 py-3.5 text-center bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold rounded-xl hover:border-gray-200 dark:border-white/20 transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {loading ? 'Creando…' : 'Crear producto'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
