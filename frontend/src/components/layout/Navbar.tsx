'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  Settings,
  UserCircle,
  Palette,
  LayoutDashboard,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { authApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useTheme } from './ThemeProvider';
import toast from 'react-hot-toast';

const NAV_LINKS = [
  { label: 'INICIO', href: '/' },
  { label: 'TIENDA', href: '/tienda' },
  { label: 'ARTESANOS', href: '/artesanos' },
  { label: 'NOSOTROS', href: '/nosotros' },
  { label: 'CONTACTO', href: '/contacto' },
];

export default function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const { itemCount, toggleCart } = useCartStore();
  const { theme, toggleTheme } = useTheme();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const userMenuRef = useRef<HTMLDivElement>(null);
  const count = itemCount();
  const isDark = theme === 'dark';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {}
    clearAuth();
    setUserMenuOpen(false);
    toast.success('Sesión cerrada');
    router.push('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/tienda?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  // Scrolled background depending on theme
  const navBg = scrolled
    ? isDark
      ? 'bg-[#0d0702]/95 backdrop-blur-md shadow-lg shadow-black/30 border-b border-[#d4751a]/20'
      : 'bg-white/95 backdrop-blur-md shadow-lg shadow-black/10 border-b border-gray-200'
    : 'bg-transparent';

  // Icon / text colors
  const iconColor = scrolled
    ? isDark
      ? 'text-white/70 hover:text-[#d4751a]'
      : 'text-gray-600 hover:text-[#d4751a]'
    : 'text-white/70 hover:text-[#d4751a]';

  const linkColor = scrolled
    ? isDark
      ? 'text-gray-700 dark:text-white/80 hover:text-[#d4751a]'
      : 'text-gray-700 hover:text-[#d4751a]'
    : 'text-gray-700 dark:text-white/80 hover:text-[#d4751a]';

  return (
    <>
      {/* ── Rainbow bar ─────────────────────────────────────────── */}
      <div className="fixed top-0 left-0 right-0 z-[51] rainbow-bar" />

      <nav
        className={cn(
          'fixed top-[4px] left-0 right-0 z-50 transition-all duration-300',
          navBg,
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">

            {/* Logo */}
            <Link href="/" className="flex items-center group">
              <Image
                src="/images/logo.png"
                alt="O'nel Artesanías Puerto Caicedo Putumayo"
                width={180}
                height={56}
                className="h-12 w-auto object-contain drop-shadow-sm"
                priority
              />
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'text-xs font-semibold tracking-widest transition-colors duration-200 relative group',
                    linkColor,
                  )}
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-[#d4751a] transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </div>

            {/* Right Icons */}
            <div className="flex items-center gap-1 sm:gap-2">

              {/* Search */}
              <button
                onClick={() => setSearchOpen(true)}
                className={cn('p-2 transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/5', iconColor)}
                aria-label="Buscar"
              >
                <Search size={20} />
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={cn('p-2 transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/5', iconColor)}
                aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                title={isDark ? 'Modo claro' : 'Modo oscuro'}
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {/* User */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => {
                    if (!isAuthenticated) {
                      router.push('/auth/login');
                    } else {
                      setUserMenuOpen(!userMenuOpen);
                    }
                  }}
                  className={cn(
                    'p-2 transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-1',
                    iconColor,
                  )}
                  aria-label="Usuario"
                >
                  {isAuthenticated && user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.firstName}
                      className="w-7 h-7 rounded-full object-cover border border-[#d4751a]/50"
                    />
                  ) : (
                    <User size={20} />
                  )}
                  {isAuthenticated && (
                    <ChevronDown
                      size={14}
                      className={cn(
                        'transition-transform hidden sm:block',
                        userMenuOpen && 'rotate-180',
                      )}
                    />
                  )}
                </button>

                {/* User Dropdown */}
                {isAuthenticated && userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-[#1a0f07] border border-gray-200 dark:border-[#d4751a]/30 rounded-xl shadow-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-white/10">
                      <p className="text-gray-900 dark:text-white font-medium text-sm">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-gray-400 dark:text-white/50 text-xs truncate">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/mi-cuenta"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                      >
                        <UserCircle size={16} className="text-[#d4751a]" />
                        Mi Cuenta
                      </Link>
                      <Link
                        href="/mi-cuenta?tab=pedidos"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                      >
                        <Package size={16} className="text-[#d4751a]" />
                        Mis Pedidos
                      </Link>
                      {user?.role === 'ARTESANO' && (
                        <>
                          <Link
                            href="/artesano/dashboard"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                          >
                            <LayoutDashboard size={16} className="text-[#d4751a]" />
                            Mi Dashboard
                          </Link>
                          <Link
                            href="/artesano/productos"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                          >
                            <Palette size={16} className="text-[#d4751a]" />
                            Mis Productos
                          </Link>
                          <Link
                            href="/artesano/pedidos"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                          >
                            <Package size={16} className="text-[#d4751a]" />
                            Pedidos Artesano
                          </Link>
                        </>
                      )}
                      {user?.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                        >
                          <Settings size={16} className="text-[#d4751a]" />
                          Panel Admin
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors w-full text-left"
                      >
                        <LogOut size={16} />
                        Cerrar Sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Cart */}
              <button
                onClick={toggleCart}
                className={cn(
                  'relative p-2 transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/5',
                  iconColor,
                )}
                aria-label="Carrito"
              >
                <ShoppingCart size={20} />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#d4751a] text-gray-900 dark:text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </button>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className={cn('lg:hidden p-2 transition-colors', iconColor)}
                aria-label="Menu"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={cn(
            'lg:hidden overflow-hidden transition-all duration-300',
            mobileOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0',
          )}
        >
          <div className="bg-white/98 dark:bg-[#0d0702]/98 backdrop-blur-md border-t border-gray-200 dark:border-white/10 px-4 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold tracking-widest text-gray-700 dark:text-white/80 hover:text-[#d4751a] py-2.5 border-b border-gray-100 dark:border-white/5 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && user?.role === 'ARTESANO' && (
              <>
                <Link href="/artesano/dashboard" onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold tracking-widest text-[#d4751a] py-2.5 border-b border-gray-100 dark:border-white/5">
                  MI DASHBOARD
                </Link>
                <Link href="/artesano/productos" onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold tracking-widest text-gray-700 dark:text-white/80 hover:text-[#d4751a] py-2.5 border-b border-gray-100 dark:border-white/5 transition-colors">
                  MIS PRODUCTOS
                </Link>
                <Link href="/artesano/pedidos" onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold tracking-widest text-gray-700 dark:text-white/80 hover:text-[#d4751a] py-2.5 border-b border-gray-100 dark:border-white/5 transition-colors">
                  MIS PEDIDOS
                </Link>
              </>
            )}
            {isAuthenticated && user?.role === 'ADMIN' && (
              <Link href="/admin" onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold tracking-widest text-[#d4751a] py-2.5 border-b border-gray-100 dark:border-white/5">
                PANEL ADMIN
              </Link>
            )}
            {/* Theme toggle row in mobile */}
            <button
              onClick={() => { toggleTheme(); setMobileOpen(false); }}
              className="flex items-center gap-2 text-sm font-semibold tracking-widest text-gray-700 dark:text-white/80 hover:text-[#d4751a] py-2.5 border-b border-gray-100 dark:border-white/5 transition-colors"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
              {isDark ? 'MODO CLARO' : 'MODO OSCURO'}
            </button>
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="text-sm font-semibold text-red-500 py-2.5 text-left tracking-widest"
              >
                CERRAR SESIÓN
              </button>
            ) : (
              <Link
                href="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold tracking-widest text-[#d4751a] py-2.5"
              >
                INICIAR SESIÓN
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-start justify-center pt-24 px-4">
          <div className="w-full max-w-2xl">
            <form onSubmit={handleSearch} className="relative">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar artesanías, materiales, técnicas..."
                className="w-full bg-white dark:bg-[#1a0f07] border border-gray-200 dark:border-[#d4751a]/40 rounded-2xl px-6 py-4 pr-14 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/40 text-lg focus:outline-none focus:border-[#d4751a]"
              />
              <button
                type="submit"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#d4751a]"
              >
                <Search size={22} />
              </button>
            </form>
            <button
              onClick={() => setSearchOpen(false)}
              className="mt-4 mx-auto flex items-center gap-2 text-gray-500 dark:text-white/50 hover:text-gray-900 dark:text-white text-sm"
            >
              <X size={14} /> Cerrar búsqueda
            </button>
          </div>
        </div>
      )}
    </>
  );
}
