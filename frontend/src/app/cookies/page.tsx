import Link from 'next/link';

export const metadata = {
  title: "Política de Cookies | O'nel Artesanías",
  description: "Información sobre el uso de cookies en la plataforma O'nel Artesanías.",
};

const TIPOS = [
  {
    nombre: 'Cookies estrictamente necesarias',
    icono: '🔒',
    descripcion: 'Son indispensables para que el sitio funcione. Incluyen la sesión de usuario autenticado y el token de seguridad. Sin ellas no podrías iniciar sesión ni completar una compra.',
    ejemplos: ['session_token', 'csrf_token', 'auth_refresh'],
    obligatoria: true,
  },
  {
    nombre: 'Cookies de preferencias',
    icono: '⚙️',
    descripcion: 'Guardan tus preferencias de navegación, como el modo claro/oscuro o el idioma seleccionado, para que no tengas que configurarlas cada vez que visitas el sitio.',
    ejemplos: ['onel-theme'],
    obligatoria: false,
  },
  {
    nombre: 'Cookies analíticas',
    icono: '📊',
    descripcion: 'Nos permiten entender cómo los usuarios navegan por el sitio (páginas visitadas, tiempo en el sitio, origen del tráfico) para mejorar la experiencia. Los datos son anónimos y agregados.',
    ejemplos: ['_ga', '_gid'],
    obligatoria: false,
  },
  {
    nombre: 'Cookies de carrito',
    icono: '🛒',
    descripcion: 'Mantienen los productos de tu carrito de compras guardados mientras navegas, incluso si cierras el navegador. Se almacenan localmente en tu dispositivo.',
    ejemplos: ['cart_store'],
    obligatoria: false,
  },
];

export default function CookiesPage() {
  return (
    <main className="min-h-screen pt-28 pb-20" style={{ backgroundColor: 'rgb(var(--background))' }}>
      <div className="max-w-3xl mx-auto px-4">

        {/* Breadcrumb */}
        <Link href="/" className="text-gray-400 dark:text-white/30 text-xs hover:text-[#d4751a] transition-colors mb-6 inline-block">
          ← Inicio
        </Link>

        {/* Header */}
        <div className="mb-10">
          <span className="text-[#d4751a] text-xs font-bold tracking-widest uppercase">Legal</span>
          <h1
            className="text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Política de Cookies
          </h1>
          <p className="text-gray-500 dark:text-white/40 text-sm">
            Última actualización: junio de 2025
          </p>
        </div>

        {/* Intro */}
        <div className="p-5 bg-[#d4751a]/8 border border-[#d4751a]/20 rounded-2xl mb-10">
          <p className="text-gray-700 dark:text-white/70 text-sm leading-relaxed">
            Las <strong className="text-gray-900 dark:text-white">cookies</strong> son pequeños archivos
            de texto que los sitios web guardan en tu dispositivo para recordar preferencias y mejorar
            la experiencia. A continuación te explicamos qué cookies usamos y para qué.
          </p>
        </div>

        {/* Qué es una cookie */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">¿Qué es una cookie?</h2>
          <p className="text-gray-600 dark:text-white/60 text-sm leading-relaxed">
            Una cookie es un pequeño fichero de texto que se descarga en tu dispositivo al visitar un sitio web.
            Las cookies permiten que el sitio recuerde tus acciones y preferencias durante un período de tiempo,
            para que no tengas que volver a configurarlas cada vez que vuelves al sitio. Las cookies en sí mismas
            no contienen información personal identificable directamente.
          </p>
        </section>

        {/* Tipos de cookies */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Cookies que utilizamos</h2>
          <div className="space-y-4">
            {TIPOS.map((tipo) => (
              <div
                key={tipo.nombre}
                className="p-5 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl"
              >
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{tipo.icono}</span>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{tipo.nombre}</h3>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    tipo.obligatoria
                      ? 'bg-red-500/15 text-red-500'
                      : 'bg-green-500/15 text-green-500'
                  }`}>
                    {tipo.obligatoria ? 'SIEMPRE ACTIVA' : 'OPCIONAL'}
                  </span>
                </div>
                <p className="text-gray-500 dark:text-white/50 text-sm leading-relaxed mb-3">
                  {tipo.descripcion}
                </p>
                <div className="flex flex-wrap gap-2">
                  {tipo.ejemplos.map((e) => (
                    <code key={e} className="text-[11px] px-2 py-0.5 bg-gray-100 dark:bg-white/5 text-[#d4751a] rounded font-mono">
                      {e}
                    </code>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Cómo gestionar */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Cómo gestionar las cookies</h2>
          <p className="text-gray-600 dark:text-white/60 text-sm leading-relaxed mb-4">
            Puedes controlar y/o eliminar las cookies desde la configuración de tu navegador.
            Ten en cuenta que desactivar ciertas cookies puede afectar el funcionamiento del sitio.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { nombre: 'Chrome', url: 'https://support.google.com/chrome/answer/95647' },
              { nombre: 'Firefox', url: 'https://support.mozilla.org/kb/cookies-information-websites-store-on-your-computer' },
              { nombre: 'Safari', url: 'https://support.apple.com/guide/safari/manage-cookies-sfri11471' },
              { nombre: 'Edge', url: 'https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge' },
            ].map((b) => (
              <a
                key={b.nombre}
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center px-3 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-700 dark:text-white/70 text-xs font-medium hover:border-[#d4751a]/40 hover:text-[#d4751a] transition-colors"
              >
                {b.nombre}
              </a>
            ))}
          </div>
        </section>

        {/* Contacto */}
        <section className="p-5 bg-gray-50 dark:bg-white/3 border border-gray-200 dark:border-white/8 rounded-2xl mb-10">
          <p className="text-gray-600 dark:text-white/60 text-sm">
            ¿Tienes preguntas sobre nuestra política de cookies? Escríbenos a{' '}
            <a href="mailto:hola@onel.com.co" className="text-[#d4751a] hover:underline">
              hola@onel.com.co
            </a>
          </p>
        </section>

        {/* Footer legal */}
        <div className="pt-8 border-t border-gray-200 dark:border-white/10 flex flex-wrap gap-4 text-xs text-gray-400 dark:text-white/30">
          <Link href="/privacidad" className="hover:text-[#d4751a] transition-colors">Política de privacidad</Link>
          <Link href="/terminos" className="hover:text-[#d4751a] transition-colors">Términos y condiciones</Link>
          <Link href="/contacto" className="hover:text-[#d4751a] transition-colors">Contacto</Link>
        </div>

      </div>
    </main>
  );
}
