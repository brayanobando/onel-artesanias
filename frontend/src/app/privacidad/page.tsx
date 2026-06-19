import Link from 'next/link';

export const metadata = {
  title: "Política de Privacidad | O'nel Artesanías",
  description: 'Conoce cómo O\'nel Artesanías recopila, usa y protege tus datos personales.',
};

const SECCIONES = [
  {
    titulo: '1. Responsable del tratamiento',
    contenido: `O'nel Artesanías Puerto Caicedo Putumayo, en adelante "O'nel", con correo de contacto hola@onel.com.co, es responsable del tratamiento de los datos personales recopilados a través de este sitio web y en el marco de sus actividades comerciales, en cumplimiento de la Ley 1581 de 2012 y el Decreto 1074 de 2015 de Colombia.`,
  },
  {
    titulo: '2. Datos que recopilamos',
    contenido: `Recopilamos los siguientes datos cuando te registras, realizas una compra o nos contactas:\n• Nombre completo y apellidos\n• Correo electrónico\n• Número de teléfono\n• Dirección de envío (ciudad, departamento, barrio, detalle)\n• Información de pago procesada por pasarelas externas seguras (no almacenamos datos de tarjetas)\n• Datos de navegación (cookies técnicas y analíticas)\n\nNo recopilamos datos sensibles como información médica, racial, política o religiosa.`,
  },
  {
    titulo: '3. Finalidad del tratamiento',
    contenido: `Tus datos son utilizados para:\n• Gestionar tu cuenta de usuario y pedidos\n• Procesar y entregar tus compras\n• Enviar confirmaciones y actualizaciones de estado de envío\n• Atender solicitudes de soporte y contacto\n• Mejorar la experiencia de uso del sitio\n• Cumplir obligaciones legales y fiscales\n\nNo usamos tus datos para publicidad de terceros ni los vendemos bajo ninguna circunstancia.`,
  },
  {
    titulo: '4. Base legal',
    contenido: `El tratamiento de tus datos se basa en:\n• Tu consentimiento al registrarte o realizar una compra\n• La ejecución del contrato de compraventa\n• El cumplimiento de obligaciones legales aplicables en Colombia`,
  },
  {
    titulo: '5. Tiempo de conservación',
    contenido: `Conservamos tus datos mientras tengas una cuenta activa y durante el tiempo necesario para cumplir las finalidades descritas. Una vez cumplidas, los datos son eliminados o anonimizados, salvo que la ley exija su conservación por un período mayor (p.ej., registros contables por 10 años).`,
  },
  {
    titulo: '6. Compartición de datos',
    contenido: `Tus datos pueden ser compartidos con:\n• Operadores logísticos para la entrega de tus pedidos\n• Pasarelas de pago (Wompi) para procesar transacciones\n• Proveedores de infraestructura tecnológica bajo contratos de confidencialidad\n\nTodos los terceros están obligados a tratar tus datos bajo estricta confidencialidad y únicamente para las finalidades autorizadas.`,
  },
  {
    titulo: '7. Tus derechos',
    contenido: `Como titular de los datos tienes derecho a:\n• Conocer, actualizar y rectificar tus datos\n• Solicitar la supresión de tus datos cuando no sea necesaria su conservación\n• Revocar el consentimiento otorgado\n• Acceder gratuitamente a tus datos\n\nPuedes ejercer estos derechos escribiéndonos a hola@onel.com.co con asunto "Derechos HABEAS DATA".`,
  },
  {
    titulo: '8. Seguridad',
    contenido: `Implementamos medidas técnicas y organizativas razonables para proteger tus datos: cifrado en tránsito (HTTPS), acceso restringido por roles, y almacenamiento en servidores seguros. Sin embargo, ningún sistema es 100% infalible; si detectas un incidente, notifícanos de inmediato.`,
  },
  {
    titulo: '9. Cambios a esta política',
    contenido: `Podemos actualizar esta política ocasionalmente. Te notificaremos por correo o mediante un aviso visible en el sitio si los cambios son significativos. La fecha de última actualización aparece al pie de esta página.`,
  },
];

export default function PrivacidadPage() {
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
            Política de Privacidad
          </h1>
          <p className="text-gray-500 dark:text-white/40 text-sm">
            Última actualización: junio de 2025 · Vigente en Colombia según Ley 1581 de 2012
          </p>
        </div>

        {/* Intro */}
        <div className="p-5 bg-[#d4751a]/8 border border-[#d4751a]/20 rounded-2xl mb-8">
          <p className="text-gray-700 dark:text-white/70 text-sm leading-relaxed">
            En O&apos;nel nos importa tu privacidad. Esta política explica de forma clara qué datos recopilamos,
            para qué los usamos y cómo los protegemos. Al usar nuestro sitio, aceptas las prácticas
            descritas aquí.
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
          <Link href="/terminos" className="hover:text-[#d4751a] transition-colors">Términos y condiciones</Link>
          <Link href="/cookies" className="hover:text-[#d4751a] transition-colors">Política de cookies</Link>
          <Link href="/contacto" className="hover:text-[#d4751a] transition-colors">Contacto</Link>
        </div>

      </div>
    </main>
  );
}
