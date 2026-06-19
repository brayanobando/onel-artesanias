'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, X, Save, ImagePlus, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

// slug → fetch producto
async function fetchProducto(slug: string) {
  const res = await api.get(`/products/${slug}`);
  return res.data;
}
async function fetchCategories() {
  const res = await api.get('/categories');
  return res.data;
}

export default function EditarProductoPage() {
  // el parámetro se llama [id] en la carpeta pero contiene el slug
  const { id: slug } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const [form, setForm]           = useState<any>(null);
  const [productoId, setProductoId] = useState<string>(''); // UUID real para el PATCH
  const [materialInput, setMaterialInput] = useState('');
  const [imageInput, setImageInput]       = useState('');
  const [uploadingImg, setUploadingImg]   = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, router]);

  const { data: producto, isLoading } = useQuery({
    queryKey: ['producto-edit', slug],
    queryFn: () => fetchProducto(slug),
    enabled: !!slug,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  // Inicializar formulario con los datos del producto
  useEffect(() => {
    if (producto && !form) {
      setProductoId(producto.id); // guardamos el UUID
      setForm({
        name       : producto.name,
        description: producto.description,
        price      : String(producto.price),
        stock      : String(producto.stock),
        categoryId : producto.categoryId,
        technique  : producto.technique  ?? '',
        origin     : producto.origin     ?? '',
        materials  : producto.materials  ?? [],
        images     : producto.images     ?? [],
        isActive   : producto.isActive,
        isFeatured : producto.isFeatured,
      });
    }
  }, [producto, form]);

  // ── Mutación de guardado ────────────────────────────────────
  const mutation = useMutation({
    mutationFn: (data: any) => api.patch(`/products/${productoId}`, data), // UUID aquí
    onSuccess: () => {
      toast.success('Producto actualizado ✓');
      queryClient.invalidateQueries({ queryKey: ['mis-productos'] });
      queryClient.invalidateQueries({ queryKey: ['producto-edit', slug] });
      router.push('/artesano/productos');
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message ?? 'Error al guardar'),
  });

  // ── Mutación de subida de imagen ───────────────────────────
  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return api.post('/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: (res) => {
      const url = res.data?.url;
      if (url) {
        setForm((p: any) => ({ ...p, images: [...p.images, url] }));
        toast.success('Imagen subida ✓');
      }
    },
    onError: () => toast.error('Error al subir imagen'),
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => setForm((prev: any) => ({ ...prev, [e.target.name]: e.target.value }));

  const addMaterial = () => {
    const m = materialInput.trim();
    if (m && !form.materials.includes(m))
      setForm((p: any) => ({ ...p, materials: [...p.materials, m] }));
    setMaterialInput('');
  };
  const removeMaterial = (m: string) =>
    setForm((p: any) => ({ ...p, materials: p.materials.filter((x: string) => x !== m) }));

  const addImageUrl = () => {
    const url = imageInput.trim();
    if (url && !form.images.includes(url))
      setForm((p: any) => ({ ...p, images: [...p.images, url] }));
    setImageInput('');
  };
  const removeImage = (url: string) =>
    setForm((p: any) => ({ ...p, images: p.images.filter((x: string) => x !== url) }));

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productoId) return;
    mutation.mutate({
      ...form,
      price: parseFloat(form.price),
      stock: parseInt(form.stock, 10),
    });
  };

  // ── Loading ─────────────────────────────────────────────────
  if (isLoading || !form) {
    return (
      <main className="min-h-screen dark:bg-[#0d0702] pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#d4751a] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  const catList: any[] = categories?.data ?? categories ?? [];

  return (
    <main className="min-h-screen pt-24 pb-16" style={{ backgroundColor: 'rgb(var(--background))' }}>
      <div className="max-w-3xl mx-auto px-4">

        {/* Header */}
        <Link
          href="/artesano/productos"
          className="inline-flex items-center gap-2 text-gray-400 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm mb-8"
        >
          <ArrowLeft size={16} /> Mi inventario
        </Link>

        <div className="flex items-center justify-between mb-8">
          <h1
            className="text-3xl font-bold text-gray-900 dark:text-white"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Editar producto
          </h1>
          <span className="text-xs text-gray-400 dark:text-white/30 font-mono truncate max-w-[160px]">
            {producto?.name}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Nombre */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
              Nombre *
            </label>
            <input
              type="text" name="name" required value={form.name} onChange={handleChange}
              className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
              Descripción *
            </label>
            <textarea
              name="description" required rows={4} value={form.description} onChange={handleChange}
              className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors resize-none"
            />
          </div>

          {/* Precio y Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
                Precio (COP) *
              </label>
              <input
                type="number" name="price" required min="1000" value={form.price} onChange={handleChange}
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
                Stock *
              </label>
              <input
                type="number" name="stock" required min="0" value={form.stock} onChange={handleChange}
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
          </div>

          {/* Categoría */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
              Categoría *
            </label>
            <select
              name="categoryId" required value={form.categoryId} onChange={handleChange}
              className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-[#d4751a]/60 transition-colors"
            >
              <option value="">Selecciona categoría…</option>
              {catList.map((cat: any) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Técnica y Origen */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
                Técnica
              </label>
              <input
                type="text" name="technique" value={form.technique} onChange={handleChange}
                placeholder="Ej. Tejido a mano"
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
                Origen
              </label>
              <input
                type="text" name="origin" value={form.origin} onChange={handleChange}
                placeholder="Ej. Puerto Caicedo, Putumayo"
                className="w-full px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors"
              />
            </div>
          </div>

          {/* Materiales */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
              Materiales
            </label>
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
                type="button" onClick={addMaterial}
                className="px-4 py-3 bg-[#d4751a]/20 border border-[#d4751a]/40 rounded-xl text-[#d4751a] hover:bg-[#d4751a]/30 transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
            {form.materials.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.materials.map((m: string) => (
                  <span key={m} className="flex items-center gap-1.5 px-3 py-1 bg-[#d4751a]/15 border border-[#d4751a]/30 rounded-full text-[#d4751a] text-xs">
                    {m}
                    <button type="button" onClick={() => removeMaterial(m)}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Imágenes */}
          <div>
            <label className="text-gray-500 dark:text-white/50 text-xs font-semibold block mb-1.5 uppercase tracking-wide">
              Imágenes
            </label>

            {/* Subir archivo */}
            <label className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-[#130b05] border border-dashed border-[#d4751a]/40 rounded-xl cursor-pointer hover:border-[#d4751a]/70 transition-colors mb-3">
              <ImagePlus size={18} className="text-[#d4751a]" />
              <span className="text-gray-500 dark:text-white/50 text-sm">
                {uploadMutation.isPending ? 'Subiendo imagen…' : 'Subir imagen desde tu computador'}
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} disabled={uploadMutation.isPending} />
            </label>

            {/* O URL */}
            <div className="flex gap-2 mb-3">
              <input
                type="url" value={imageInput} onChange={(e) => setImageInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImageUrl())}
                placeholder="O pega una URL: https://…"
                className="flex-1 px-4 py-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors text-sm"
              />
              <button
                type="button" onClick={addImageUrl}
                className="px-4 py-3 bg-[#d4751a]/20 border border-[#d4751a]/40 rounded-xl text-[#d4751a] hover:bg-[#d4751a]/30 transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>

            {/* Preview */}
            {form.images.length > 0 && (
              <div className="grid grid-cols-4 gap-3">
                {form.images.map((url: string, idx: number) => (
                  <div key={url} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-white/10">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <div className="absolute bottom-0 left-0 right-0 bg-[#d4751a]/80 text-gray-900 dark:text-white text-[9px] text-center py-0.5 font-semibold">
                        PRINCIPAL
                      </div>
                    )}
                    <button
                      type="button" onClick={() => removeImage(url)}
                      className="absolute top-1 right-1 w-6 h-6 bg-black/70 rounded-full flex items-center justify-center text-gray-900 dark:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Visibilidad */}
          <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox" checked={form.isActive}
                onChange={(e) => setForm((p: any) => ({ ...p, isActive: e.target.checked }))}
                className="w-4 h-4 accent-[#d4751a]"
              />
              <div>
                <p className="text-gray-700 dark:text-white/80 text-sm font-medium">Producto activo</p>
                <p className="text-gray-400 dark:text-white/30 text-xs">Visible en la tienda para los clientes</p>
              </div>
            </label>
            {user?.role === 'ADMIN' && (
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox" checked={form.isFeatured}
                  onChange={(e) => setForm((p: any) => ({ ...p, isFeatured: e.target.checked }))}
                  className="w-4 h-4 accent-[#d4751a]"
                />
                <div>
                  <p className="text-gray-700 dark:text-white/80 text-sm font-medium">Producto destacado</p>
                  <p className="text-gray-400 dark:text-white/30 text-xs">Aparece en la sección de destacados del inicio</p>
                </div>
              </label>
            )}
          </div>

          {/* Botones */}
          <div className="flex gap-4 pt-2">
            <Link
              href="/artesano/productos"
              className="flex-1 py-3.5 text-center bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white font-bold rounded-xl hover:border-gray-300 dark:hover:border-gray-200 dark:border-white/20 transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit" disabled={mutation.isPending || uploadMutation.isPending}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #d4751a 0%, #2a9d8f 100%)' }}
            >
              {mutation.isPending
                ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Guardando…</>
                : <><Save size={16} /> Guardar cambios</>
              }
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
