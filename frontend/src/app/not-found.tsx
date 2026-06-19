import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: 'rgb(var(--background))' }}>
      <div className="text-center max-w-lg">

        {/* Decoración */}
        <div className="text-8xl mb-6 select-none">🧺</div>

        {/* Código */}
        <p className="text-[#d4751a] text-sm font-bold tracking-widest uppercase mb-3">
          Error 404
        </p>

        {/* Título */}
        <h1
          className="text-4xl font-bold text-gray-900 dark:text-white mb-4"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Página no encontrada
        </h1>

        {/* Descripción */}
        <p className="text-gray-500 dark:text-white/50 text-base mb-10 leading-relaxed">
          Parece que esta página no existe o fue movida. No te preocupes, nuestras
          artesanías siguen aquí esperándote.
        </p>

        {/* Acciones */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="px-8 py-3 text-gray-900 dark:text-white font-bold rounded-xl text-sm transition-opacity hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #d4751a 0%, #2a9d8f 100%)' }}
          >
            Ir al inicio
          </Link>
          <Link
            href="/tienda"
            className="px-8 py-3 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white font-bold rounded-xl text-sm hover:border-gray-300 dark:hover:border-gray-200 dark:border-white/20 transition-colors"
          >
            Ver tienda
          </Link>
        </div>

        {/* Links rápidos */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {[
            { label: 'Artesanos', href: '/artesanos' },
            { label: 'Nosotros', href: '/nosotros' },
            { label: 'Contacto', href: '/contacto' },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-gray-400 dark:text-white/30 text-sm hover:text-[#d4751a] transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </div>

      </div>
    </main>
  );
}
