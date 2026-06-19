import Link from 'next/link';

export const metadata = {
  title: "Términos y Condiciones | O'nel Artesanías",
  description: "Términos y condiciones de uso de la plataforma O'nel Artesanías Puerto Caicedo Putumayo.",
};

const SECCIONES = [
  {
    titulo: '1. Aceptación de los términos',
    contenido: `Al acceder y usar la plataforma O'nel (onel.com.co), aceptas estar vinculado por estos Términos y Condiciones. Si no estás de acuerdo con alguna parte, te pedimos que no uses el sitio. O'nel se reserva el derecho de modificar estos términos en cualquier momento; los cambios entran en vigor al publicarse en el sitio.`,
  },
  {
    titulo: '2. Uso del sitio',
    contenido: `Puedes usar O'nel para:\n• Explorar y comprar productos artesanales\n• Crear una cuenta como comprador o artesano\n• Gestionar pedidos y seguimiento de envíos\n\nQueda prohibido:\n• Usar el sitio para actividades ilegales o fraudulentas\n• Publicar contenido falso, ofensivo o que viole derechos de terceros\n• Intentar acceder sin autorización a sistemas o cuentas ajenas\n• Reproducir, distribuir o modificar el contenido del sitio sin autorización`,
  },
  {
    titulo: '3. Registro y cuenta',
    contenido: `Para realizar compras debes registrarte con información veraz y actualizada. Eres responsable de mantener la confidencialidad de tu contraseña y de todas las actividades que ocurran bajo tu cuenta. Notifícanos de inmediato a hola@onel.com.co si sospechas un uso no autorizado.`,
  },
  {
    titulo: '4. Productos y precios',
    contenido: `Los precios se muestran en Pesos Colombianos (COP) e incluyen IVA cuando aplica. O'nel se reserva el derecho de modificar precios sin previo aviso, pero los pedidos confirmados se respetan al precio acordado. Las imágenes son referenciales; al tratarse de artesanías hechas a mano, pueden existir variaciones menores en colores y detalles.`,
  },
  {
    titulo: '5. Proceso de compra',
    contenido: `Al confirmar un pedido:\n• Recibirás un correo de confirmación con el resumen\n• El pago se procesa mediante pasarelas seguras (Wompi)\n• El artesano preparará tu pedido en un plazo de 3–5 días hábiles\n• El envío se realizará por transportadoras aliadas a todo Colombia\n\nO'nel actúa como intermediario entre compradores y artesanos, garantizando la calidad y autenticidad de los productos.`,
  },
  {
    titulo: '6. Política de devoluciones',
    contenido: `Aceptamos devoluciones en los siguientes casos:\n• Producto defectuoso o dañado durante el envío (reportar en 48 horas)\n• Producto diferente al descrito o imagen engañosa\n\nNo aceptamos devoluciones por cambio de opinión una vez enviado el producto, dado el carácter artesanal y único de cada pieza. Para iniciar una devolución escríbenos a hola@onel.com.co.`,
  },
  {
    titulo: '7. Artesanos en la plataforma',
    contenido: `Los artesanos registrados en O'nel deben:\n• Publicar únicamente productos de su propia autoría\n• Mantener información veraz sobre materiales, técnicas y origen\n• Cumplir con los tiempos de preparación declarados\n• Respetar los precios publicados\n\nO'nel puede suspender cuentas que incumplan estas condiciones sin previo aviso.`,
  },
  {
    titulo: '8. Propiedad intelectual',
    contenido: `Todo el contenido de O'nel (logo, textos, diseño, fotografías) es propiedad de O'nel o de sus artesanos y está protegido por derechos de autor. Los diseños artesanales son patrimonio cultural del Pueblo Yanacona. Queda prohibida su reproducción sin autorización expresa.`,
  },
  {
    titulo: '9. Limitación de responsabilidad',
    contenido: `O'nel no será responsable por daños indirectos, pérdida de datos o interrupciones del servicio. La responsabilidad máxima de O'nel ante cualquier reclamación se limita al valor del pedido en disputa.`,
  },
  {
    titulo: '10. Ley aplicable',
    contenido: `Estos términos se rigen por las leyes de la República de Colombia. Cualquier disputa se resolverá en los tribunales competentes de Bogotá D.C., Colombia, salvo acuerdo en contrario.`,
  },
];

export default function TerminosPage() {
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
            Términos y Condiciones
          </h1>
          <p className="text-gray-500 dark:text-white/40 text-sm">
            Última actualización: junio de 2025 · Al usar este sitio aceptas estos términos
          </p>
        </div>

        {/* Intro */}
        <div className="p-5 bg-[#d4751a]/8 border border-[#d4751a]/20 rounded-2xl mb-8">
          <p className="text-gray-700 dark:text-white/70 text-sm leading-relaxed">
            Estos términos regulan el uso de la plataforma O&apos;nel Artesanías. Te recomendamos
            leerlos con atención antes de realizar una compra o registrarte como artesano.
          </p>
        </div>

        {/* Secciones */}
        <div className="space-y-8">
          {SECCIONES.map((s) => (
            <section key={s.titulo}>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{s.titulo}</h2>
              <div className="text-gray-600 dark:text-white/60 text-sm leading-relaxed whitespace-pre-line">
                {s.contenido}
              </div>
            </section>
          ))}
        </div>

        {/* Footer legal */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-white/10 flex flex-wrap gap-4 text-xs text-gray-400 dark:text-white/30">
          <Link href="/privacidad" className="hover:text-[#d4751a] transition-colors">Política de privacidad</Link>
          <Link href="/cookies" className="hover:text-[#d4751a] transition-colors">Política de cookies</Link>
          <Link href="/contacto" className="hover:text-[#d4751a] transition-colors">Contacto</Link>
        </div>

      </div>
    </main>
  );
}
