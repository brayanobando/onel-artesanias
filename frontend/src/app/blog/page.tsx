import Link from 'next/link';

export const metadata = {
  title: "Blog | O'nel Artesanías",
  description: 'Historias, técnicas ancestrales y cultura del Pueblo Yanacona de Puerto Caicedo, Putumayo.',
};

const ARTICULOS = [
  {
    slug       : 'tejido-chaquiras-yanacona',
    categoria  : 'Técnicas',
    titulo     : 'El tejido con chaquiras: un lenguaje de colores',
    extracto   : 'Las chaquiras no son simples cuentas de vidrio. Para el Pueblo Yanacona, cada color tiene un significado cosmogónico: el azul representa el agua y el conocimiento, el rojo la vida y la sangre de la tierra, el amarillo el sol y la abundancia.',
    fecha      : '15 mayo 2025',
    lectura    : '5 min',
    emoji      : '📿',
    color      : 'from-[#d4751a]/20 to-[#d4751a]/5',
  },
  {
    slug       : 'cesteria-palma-iraca',
    categoria  : 'Materiales',
    titulo     : 'Palma e iraca: los materiales que hablan',
    extracto   : 'La palma de vino y la iraca crecen en las selvas del Putumayo. Los artesanos Yanacona las recolectan en luna llena, cuando las fibras están más resistentes. El proceso de preparación puede durar varios días antes de comenzar a tejer.',
    fecha      : '2 mayo 2025',
    lectura    : '4 min',
    emoji      : '🌿',
    color      : 'from-[#2a9d8f]/20 to-[#2a9d8f]/5',
  },
  {
    slug       : 'ceramica-ancestral-putumayo',
    categoria  : 'Cultura',
    titulo     : 'La arcilla que guarda memorias',
    extracto   : 'La cerámica Yanacona no es decorativa antes que funcional: es un archivo. Los motivos geométricos impresos en cada cuenco y jarrón son fragmentos de un lenguaje visual que los mayores han transmitido por generaciones sin necesidad de escritura.',
    fecha      : '20 abril 2025',
    lectura    : '6 min',
    emoji      : '🏺',
    color      : 'from-purple-500/20 to-purple-500/5',
  },
  {
    slug       : 'comercio-justo-artesanos',
    categoria  : 'Comercio Justo',
    titulo     : '¿Por qué el precio justo importa?',
    extracto   : 'Cuando compras una mochila por $30.000 en un mercado de artesanías, ¿cuánto llega al artesano que tardó tres días en hacerla? En O\'nel el 85% del precio va directamente al creador. Aquí explicamos por qué ese porcentaje es nuestra razón de ser.',
    fecha      : '8 abril 2025',
    lectura    : '3 min',
    emoji      : '⚖️',
    color      : 'from-green-500/20 to-green-500/5',
  },
  {
    slug       : 'pueblo-yanacona-puerto-caicedo',
    categoria  : 'Comunidad',
    titulo     : 'El Pueblo Yanacona: raíces que persisten',
    extracto   : 'Originarios de los Andes del sur, los Yanacona llevan siglos tejiendo identidad en medio de la selva del Putumayo. Hoy, en Puerto Caicedo, sus artesanías son una forma de resistencia cultural y un puente entre la tradición y el presente.',
    fecha      : '25 marzo 2025',
    lectura    : '7 min',
    emoji      : '🏔️',
    color      : 'from-amber-500/20 to-amber-500/5',
  },
  {
    slug       : 'talla-madera-cedro',
    categoria  : 'Técnicas',
    titulo     : 'La talla en cedro: paciencia hecha arte',
    extracto   : 'El cedro del Putumayo tiene una veta suave pero firme. Los talladores Yanacona trabajan con formones heredados de sus padres, escuchando la madera antes de cada corte. Una figura puede tardar entre cuatro días y dos semanas en completarse.',
    fecha      : '10 marzo 2025',
    lectura    : '5 min',
    emoji      : '🪵',
    color      : 'from-orange-500/20 to-orange-500/5',
  },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen pt-28 pb-20" style={{ backgroundColor: 'rgb(var(--background))' }}>
      <div className="max-w-5xl mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="text-[#d4751a] text-xs font-bold tracking-widest uppercase">Historias y saberes</span>
          <h1
            className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mt-3 mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Blog O&apos;nel
          </h1>
          <p className="text-gray-500 dark:text-white/50 text-base max-w-xl mx-auto">
            Técnicas ancestrales, cultura Yanacona y reflexiones sobre el comercio justo
            desde Puerto Caicedo, Putumayo.
          </p>
        </div>

        {/* Artículo destacado */}
        <div className="mb-10 p-8 bg-gradient-to-br from-[#d4751a]/15 to-transparent border border-[#d4751a]/20 rounded-3xl">
          <span className="inline-block text-[10px] font-bold tracking-widest text-[#d4751a] uppercase mb-3 px-2.5 py-1 bg-[#d4751a]/15 rounded-full">
            Destacado
          </span>
          <div className="flex items-start gap-4">
            <span className="text-5xl">{ARTICULOS[0].emoji}</span>
            <div>
              <p className="text-[#d4751a] text-xs font-semibold mb-1">{ARTICULOS[0].categoria}</p>
              <h2
                className="text-2xl font-bold text-gray-900 dark:text-white mb-3"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {ARTICULOS[0].titulo}
              </h2>
              <p className="text-gray-600 dark:text-white/60 text-sm leading-relaxed mb-4">
                {ARTICULOS[0].extracto}
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-white/30">
                <span>{ARTICULOS[0].fecha}</span>
                <span>·</span>
                <span>{ARTICULOS[0].lectura} de lectura</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grid de artículos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ARTICULOS.slice(1).map((a) => (
            <article
              key={a.slug}
              className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden hover:border-[#d4751a]/30 transition-colors group"
            >
              {/* Color band */}
              <div className={`h-1.5 bg-gradient-to-r ${a.color}`} />

              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold tracking-wider text-[#d4751a] uppercase px-2.5 py-1 bg-[#d4751a]/10 rounded-full">
                    {a.categoria}
                  </span>
                  <span className="text-2xl">{a.emoji}</span>
                </div>

                <h3
                  className="text-base font-bold text-gray-900 dark:text-white mb-2 group-hover:text-[#d4751a] transition-colors leading-snug"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {a.titulo}
                </h3>

                <p className="text-gray-500 dark:text-white/50 text-xs leading-relaxed mb-4 line-clamp-3">
                  {a.extracto}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-400 dark:text-white/30">
                  <span>{a.fecha}</span>
                  <span>{a.lectura}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Coming soon banner */}
        <div className="mt-14 text-center p-8 border border-dashed border-gray-300 dark:border-white/10 rounded-2xl">
          <p className="text-2xl mb-3">✍️</p>
          <p className="text-gray-700 dark:text-white/70 font-medium mb-1">Más artículos próximamente</p>
          <p className="text-gray-400 dark:text-white/30 text-sm">
            Estamos documentando las historias de nuestros artesanos. Vuelve pronto.
          </p>
          <Link
            href="/tienda"
            className="mt-5 inline-block px-6 py-2.5 text-sm font-bold text-gray-900 dark:text-white rounded-xl hover:opacity-90 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #d4751a 0%, #2a9d8f 100%)' }}
          >
            Mientras tanto, visita la tienda
          </Link>
        </div>

      </div>
    </main>
  );
}
