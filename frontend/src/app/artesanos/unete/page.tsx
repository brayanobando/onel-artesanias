'use client';

import Link from 'next/link';
import { ArrowLeft, CheckCircle, Palette, ShoppingBag, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const beneficios = [
  {
    icon: Palette,
    title: 'Muestra tu arte',
    desc: 'Publica tus creaciones con fotos, descripción de materiales y técnicas.',
  },
  {
    icon: ShoppingBag,
    title: 'Vende en línea',
    desc: 'Recibe pedidos de todo Colombia sin salir de tu comunidad.',
  },
  {
    icon: TrendingUp,
    title: 'Haz crecer tu negocio',
    desc: 'Accede a reportes de ventas y gestiona tu inventario fácilmente.',
  },
];

const pasos = [
  'Regístrate con tu correo electrónico.',
  'Tu cuenta será revisada y activada como artesano.',
  'Sube tus productos con fotos y descripción.',
  '¡Empieza a recibir pedidos!',
];

export default function UneteArtesanoPage() {
  const { user } = useAuthStore();

  return (
    <main className="min-h-screen pt-24 pb-16">
      {/* Back */}
      <div className="max-w-4xl mx-auto px-4 mb-8">
        <Link
          href="/artesanos"
          className="inline-flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] transition-colors text-sm"
        >
          <ArrowLeft size={16} /> Nuestros artesanos
        </Link>
      </div>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 text-center mb-16">
        <span className="text-6xl mb-6 block">🌀</span>
        <h1
          className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Conviértete en Artesano O'nel
        </h1>
        <p className="text-gray-600 dark:text-white/60 text-lg max-w-xl mx-auto">
          Lleva las tradiciones del Pueblo Yanacona a todo Colombia. Únete a nuestra
          comunidad de artesanos del Putumayo.
        </p>
      </section>

      {/* Beneficios */}
      <section className="max-w-4xl mx-auto px-4 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {beneficios.map((b) => (
            <div
              key={b.title}
              className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-6 text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-[#d4751a]/15 flex items-center justify-center mx-auto mb-4">
                <b.icon size={22} className="text-[#d4751a]" />
              </div>
              <h3
                className="text-gray-900 dark:text-white font-semibold text-lg mb-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {b.title}
              </h3>
              <p className="text-gray-500 dark:text-white/50 text-sm">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pasos */}
      <section className="max-w-2xl mx-auto px-4 mb-16">
        <h2
          className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-8"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          ¿Cómo funciona?
        </h2>
        <div className="space-y-4">
          {pasos.map((paso, i) => (
            <div key={i} className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-[#d4751a]/20 border border-[#d4751a]/40 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[#d4751a] text-sm font-bold">{i + 1}</span>
              </div>
              <p className="text-white/70 pt-1">{paso}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-lg mx-auto px-4 text-center">
        <div className="bg-gradient-to-br from-[#d4751a]/10 to-transparent border border-[#d4751a]/20 rounded-3xl p-10">
          {user ? (
            <>
              <CheckCircle size={40} className="text-[#d4751a] mx-auto mb-4" />
              <h3
                className="text-gray-900 dark:text-white text-xl font-bold mb-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                ¡Ya tienes una cuenta!
              </h3>
              <p className="text-gray-600 dark:text-white/60 text-sm mb-6">
                Contacta a nuestro equipo en{' '}
                <span className="text-[#d4751a]">admin@onel.com.co</span> para
                activar tu perfil de artesano.
              </p>
              <Link
                href="/mi-cuenta"
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                Ir a mi cuenta
              </Link>
            </>
          ) : (
            <>
              <h3
                className="text-gray-900 dark:text-white text-xl font-bold mb-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                ¿Listo para empezar?
              </h3>
              <p className="text-gray-600 dark:text-white/60 text-sm mb-6">
                Crea tu cuenta gratuita y comienza a vender tus artesanías.
              </p>
              <Link
                href="/auth/registro"
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                Crear cuenta gratis
              </Link>
              <p className="text-gray-400 dark:text-white/30 text-xs mt-4">
                ¿Ya tienes cuenta?{' '}
                <Link href="/auth/login" className="text-[#d4751a] hover:underline">
                  Inicia sesión
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
