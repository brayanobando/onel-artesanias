'use client';
// Redirige al formulario compartido con backUrl correcto
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NuevoProductoArtesanoPage() {
  const router = useRouter();
  useEffect(() => { router.replace('/admin/productos/nuevo'); }, [router]);
  return null;
}
