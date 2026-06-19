import Image from 'next/image';
import Link from 'next/link';
import { Instagram, Facebook, Twitter, Youtube, Mail, Phone, MapPin, Truck, Shield, Heart, Leaf } from 'lucide-react';

const TIENDA_LINKS = [
  { label: 'Todos los productos', href: '/tienda' },
  { label: 'Mochilas y bolsos', href: '/tienda?category=mochilas' },
  { label: 'Cestería', href: '/tienda?category=cesteria' },
  { label: 'Textiles', href: '/tienda?category=textiles' },
  { label: 'Joyería artesanal', href: '/tienda?category=joyeria' },
  { label: 'Decoración', href: '/tienda?category=decoracion' },
];

const ARTESANOS_LINKS = [
  { label: 'Conoce nuestros artesanos', href: '/artesanos' },
  { label: 'Pueblo Yanacona', href: '/artesanos?comunidad=yanacona' },
  { label: 'Conviértete en artesano', href: '/artesanos/unete' },
  { label: 'Programa de apoyo', href: '/nosotros#programa' },
];

const NOSOTROS_LINKS = [
  { label: 'Nuestra historia', href: '/nosotros' },
  { label: 'Misión y visión', href: '/nosotros#mision' },
  { label: 'Comercio justo', href: '/nosotros#comercio-justo' },
  { label: 'Blog', href: '/blog' },
];

const CONTACTO_LINKS = [
  { label: 'Puerto Caicedo, Putumayo', icon: MapPin },
  { label: '+57 316 000 0000', icon: Phone },
  { label: 'hola@onel.com.co', icon: Mail },
];

const FEATURES = [
  { icon: Truck, label: 'Envíos a todo Colombia', desc: 'Entrega puerta a puerta' },
  { icon: Shield, label: 'Pagos 100% seguros', desc: 'Transacciones encriptadas' },
  { icon: Heart, label: 'Apoya el comercio justo', desc: 'Precio justo al artesano' },
  { icon: Leaf, label: 'Hecho con amor y tradición', desc: 'Materiales naturales' },
];

export default function Footer() {
  return (
    <footer className="bg-[#f0ede6] dark:bg-[#080401] border-t border-gray-200 dark:border-[#d4751a]/20">
      {/* Feature bar */}
      <div className="border-b border-gray-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#d4751a]/10 border border-[#d4751a]/30 flex items-center justify-center">
                  <f.icon size={18} className="text-[#d4751a]" />
                </div>
                <div>
                  <p className="text-gray-800 dark:text-white text-xs font-semibold leading-tight">{f.label}</p>
                  <p className="text-gray-400 dark:text-white/40 text-xs mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex mb-4">
              <Image
                src="/images/logo.png"
                alt="O'nel Artesanías Puerto Caicedo Putumayo"
                width={180}
                height={56}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="text-gray-500 dark:text-white/50 text-sm leading-relaxed max-w-xs mt-4">
              Creaciones que nacen de nuestras manos, nuestras historias y la fuerza de la naturaleza.
            </p>
            <p className="text-gray-400 dark:text-white/30 text-xs mt-3 italic">
              Pueblo Yanacona · Putumayo, Colombia
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-3 mt-6">
              {[
                { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
                { icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
                { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
                { icon: Youtube, href: 'https://youtube.com', label: 'Youtube' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-gray-300 dark:border-white/15 flex items-center justify-center text-gray-500 dark:text-white/50 hover:text-[#d4751a] hover:border-[#d4751a]/50 transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Tienda */}
          <div>
            <h4
              className="text-gray-800 dark:text-white font-semibold text-sm tracking-widest uppercase mb-5"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Tienda
            </h4>
            <ul className="space-y-2.5">
              {TIENDA_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-gray-500 dark:text-white/50 text-sm hover:text-[#d4751a] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Artesanos + Nosotros */}
          <div>
            <h4
              className="text-gray-800 dark:text-white font-semibold text-sm tracking-widest uppercase mb-5"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Artesanos
            </h4>
            <ul className="space-y-2.5">
              {ARTESANOS_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-gray-500 dark:text-white/50 text-sm hover:text-[#d4751a] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h4
              className="text-gray-800 dark:text-white font-semibold text-sm tracking-widest uppercase mb-5 mt-8"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Nosotros
            </h4>
            <ul className="space-y-2.5">
              {NOSOTROS_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-gray-500 dark:text-white/50 text-sm hover:text-[#d4751a] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4
              className="text-gray-800 dark:text-white font-semibold text-sm tracking-widest uppercase mb-5"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Contacto
            </h4>
            <ul className="space-y-3">
              {CONTACTO_LINKS.map((l) => (
                <li key={l.label} className="flex items-start gap-2.5">
                  <l.icon size={15} className="text-[#d4751a] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-500 dark:text-white/50 text-sm">{l.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 p-4 rounded-xl bg-[#d4751a]/10 border border-[#d4751a]/20">
              <p className="text-gray-800 dark:text-white text-xs font-medium mb-1">Newsletter</p>
              <p className="text-gray-400 dark:text-white/40 text-xs mb-3">Recibe novedades y ofertas especiales</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="tu@email.com"
                  className="flex-1 bg-white dark:bg-[#0d0702] border border-gray-300 dark:border-white/10 rounded-lg px-3 py-1.5 text-xs text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:border-[#d4751a]/50"
                />
                <button className="bg-[#d4751a] hover:bg-[#c06518] text-gray-900 dark:text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors">
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-400 dark:text-white/30 text-xs">
            © {new Date().getFullYear()} O&apos;nel Artesanías. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacidad" className="text-gray-400 dark:text-white/30 text-xs hover:text-[#d4751a] transition-colors">
              Privacidad
            </Link>
            <Link href="/terminos" className="text-gray-400 dark:text-white/30 text-xs hover:text-[#d4751a] transition-colors">
              Términos
            </Link>
            <Link href="/cookies" className="text-gray-400 dark:text-white/30 text-xs hover:text-[#d4751a] transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
