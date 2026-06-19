import Link from 'next/link';

const valores = [
  {
    emoji: '🌿',
    title: 'Comercio Justo',
    desc: 'El 85% del precio de cada producto va directamente al artesano. Creemos en una economía que honra el trabajo ancestral.',
  },
  {
    emoji: '🏔️',
    title: 'Origen Certificado',
    desc: 'Todos nuestros productos provienen de comunidades del Pueblo Yanacona en Puerto Caicedo, Putumayo.',
  },
  {
    emoji: '♻️',
    title: 'Sostenibilidad',
    desc: 'Materiales naturales, técnicas sin impacto ambiental y empaques biodegradables en cada envío.',
  },
  {
    emoji: '📚',
    title: 'Preservación Cultural',
    desc: 'Cada compra financia talleres de transmisión de saberes a nuevas generaciones de artesanos.',
  },
];

const equipo = [
  { nombre: 'Comunidad Yanacona', rol: 'Artesanos y guardianes del saber', emoji: '🎨' },
  { nombre: 'Puerto Caicedo', rol: 'Municipio del Putumayo, Colombia', emoji: '📍' },
  { nombre: 'Desde 2024', rol: 'Conectando tradición y tecnología', emoji: '🌀' },
];

export default function NosotrosPage() {
  return (
    <main className="min-h-screen pt-24 pb-20">

      {/* ── Hero ────────────────────────────────────────────────────── */}
      <section className="relative py-20 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#d4751a]/8 to-transparent pointer-events-none" />
        <div className="relative max-w-3xl mx-auto">
          <span className="text-6xl mb-6 block">🌀</span>
          <h1
            className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-5"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Sobre O&apos;nel Artesanías
          </h1>
          <p className="text-gray-600 dark:text-white/60 text-lg leading-relaxed">
            Somos un puente entre las manos que crean y los corazones que valoran.
            Nacimos en Puerto Caicedo, Putumayo, para llevar la riqueza cultural
            del Pueblo Yanacona a todo Colombia.
          </p>
        </div>
      </section>

      {/* ── Historia ────────────────────────────────────────────────── */}
      <section id="nuestra-historia" className="max-w-4xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-3">
              Nuestra historia
            </p>
            <h2
              className="text-3xl font-bold text-gray-900 dark:text-white mb-5"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Raíces que tejen el futuro
            </h2>
            <p className="text-gray-600 dark:text-white/60 leading-relaxed mb-4">
              O&apos;nel nació de la necesidad de preservar técnicas artesanales que llevan
              siglos en las manos del Pueblo Yanacona. En un mundo que avanza rápido,
              nuestras comunidades necesitaban un espacio digital donde sus creaciones
              pudieran encontrar a quienes las aprecian.
            </p>
            <p className="text-gray-600 dark:text-white/60 leading-relaxed">
              Hoy conectamos directamente a los artesanos del Putumayo con compradores
              en todo el país, eliminando intermediarios y garantizando que cada pieza
              lleve consigo su historia, su técnica y su alma.
            </p>
          </div>
          <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-3xl p-8 text-center">
            <div className="text-5xl font-bold text-[#d4751a] mb-1">85%</div>
            <p className="text-gray-500 dark:text-white/50 text-sm mb-6">del precio va al artesano</p>
            <div className="text-5xl font-bold text-[#d4751a] mb-1">100%</div>
            <p className="text-gray-500 dark:text-white/50 text-sm mb-6">artesanías con origen certificado</p>
            <div className="text-5xl font-bold text-[#d4751a] mb-1">3</div>
            <p className="text-gray-500 dark:text-white/50 text-sm">comunidades Yanacona participantes</p>
          </div>
        </div>
      </section>

      {/* ── Misión y Visión ─────────────────────────────────────────── */}
      <section id="mision" className="bg-white dark:bg-[#130b05] border-y border-gray-100 dark:border-white/5 py-16 px-4">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
          <div className="border border-[#d4751a]/20 rounded-2xl p-8">
            <div className="w-10 h-10 rounded-xl bg-[#d4751a]/15 flex items-center justify-center mb-4">
              <span className="text-xl">🎯</span>
            </div>
            <h3
              className="text-gray-900 dark:text-white text-xl font-bold mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Misión
            </h3>
            <p className="text-gray-600 dark:text-white/60 leading-relaxed">
              Conectar a los artesanos del Pueblo Yanacona con el mercado nacional
              mediante una plataforma digital que garantice comercio justo,
              visibilidad cultural y sostenibilidad económica para las comunidades
              artesanas del Putumayo.
            </p>
          </div>
          <div className="border border-[#d4751a]/20 rounded-2xl p-8">
            <div className="w-10 h-10 rounded-xl bg-[#d4751a]/15 flex items-center justify-center mb-4">
              <span className="text-xl">🔭</span>
            </div>
            <h3
              className="text-gray-900 dark:text-white text-xl font-bold mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Visión
            </h3>
            <p className="text-gray-600 dark:text-white/60 leading-relaxed">
              Ser la plataforma de referencia del artesanado colombiano, donde cada
              pieza es reconocida como patrimonio cultural vivo y cada artesano cuenta
              con los recursos para transmitir su saber a las próximas generaciones.
            </p>
          </div>
        </div>
      </section>

      {/* ── Valores / Comercio Justo ────────────────────────────────── */}
      <section id="comercio-justo" className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-3">
            Lo que nos mueve
          </p>
          <h2
            className="text-3xl font-bold text-gray-900 dark:text-white"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Nuestros valores
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
          {valores.map((v) => (
            <div
              key={v.title}
              className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 hover:border-[#d4751a]/30 rounded-2xl p-6 text-center transition-colors duration-300"
            >
              <span className="text-4xl mb-4 block">{v.emoji}</span>
              <h3
                className="text-gray-900 dark:text-white font-semibold mb-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {v.title}
              </h3>
              <p className="text-gray-500 dark:text-white/50 text-sm leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Programa de apoyo ───────────────────────────────────────── */}
      <section id="programa" className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-br from-[#d4751a]/10 to-transparent border border-[#d4751a]/20 rounded-3xl p-10">
          <div className="text-center mb-8">
            <span className="text-4xl mb-4 block">🤝</span>
            <h2
              className="text-2xl font-bold text-gray-900 dark:text-white mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Programa de apoyo artesanal
            </h2>
            <p className="text-gray-600 dark:text-white/60 max-w-xl mx-auto">
              Más allá de la venta, acompañamos a nuestros artesanos con capacitaciones,
              fotografía de productos y acceso a materiales a precio justo.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-center">
            {[
              { label: 'Talleres anuales', value: '12+' },
              { label: 'Artesanos beneficiados', value: '30+' },
              { label: 'Técnicas documentadas', value: '8' },
            ].map((stat) => (
              <div key={stat.label} className="bg-gray-100 dark:bg-[#0d0702]/60 rounded-xl p-4">
                <div className="text-3xl font-bold text-[#d4751a] mb-1">{stat.value}</div>
                <div className="text-gray-500 dark:text-white/50 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Equipo / datos ──────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <div className="flex flex-wrap justify-center gap-6">
          {equipo.map((e) => (
            <div
              key={e.nombre}
              className="flex items-center gap-3 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl px-6 py-4"
            >
              <span className="text-2xl">{e.emoji}</span>
              <div>
                <p className="text-gray-900 dark:text-white font-semibold text-sm">{e.nombre}</p>
                <p className="text-gray-500 dark:text-white/40 text-xs">{e.rol}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────── */}
      <section className="max-w-xl mx-auto px-4 text-center pb-8">
        <h2
          className="text-2xl font-bold text-gray-900 dark:text-white mb-4"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Sé parte del cambio
        </h2>
        <p className="text-gray-600 dark:text-white/60 mb-8">
          Compra una artesanía y contribuye directamente a preservar la cultura Yanacona.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/tienda"
            className="px-8 py-3 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
          >
            Explorar tienda
          </Link>
          <Link
            href="/artesanos"
            className="px-8 py-3 bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold rounded-xl hover:border-[#d4751a]/40 transition-colors"
          >
            Conocer artesanos
          </Link>
        </div>
      </section>

    </main>
  );
}
