'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Eye, EyeOff, Loader2, Mail, Lock, User, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import type { AuthResponse } from '@/types';

// ── Schemas ────────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z
  .object({
    firstName: z.string().min(2, 'Mínimo 2 caracteres'),
    lastName: z.string().min(2, 'Mínimo 2 caracteres'),
    email: z.string().email('Email inválido'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register';
  onSuccess?: () => void;
}

// ── Field component ────────────────────────────────────────────────────────
function Field({
  label,
  error,
  icon: Icon,
  type = 'text',
  showToggle,
  onToggle,
  ...props
}: {
  label: string;
  error?: string;
  icon: React.ElementType;
  type?: string;
  showToggle?: boolean;
  onToggle?: () => void;
  [key: string]: any;
}) {
  return (
    <div>
      <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">{label}</label>
      <div className="relative">
        <Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" />
        <input
          type={type}
          className={cn(
            'w-full bg-gray-50 dark:bg-[#1a0f07] border rounded-xl pl-9 pr-4 py-2.5 text-gray-900 dark:text-white text-sm placeholder-white/20 focus:outline-none transition-colors',
            error ? 'border-red-500/50 focus:border-red-500' : 'border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50',
            showToggle && 'pr-10',
          )}
          {...props}
        />
        {showToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 hover:text-gray-600 dark:text-white/60"
          >
            {type === 'password' ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}

export default function AuthModal({ isOpen, onClose, defaultTab = 'login', onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const { setAuth } = useAuthStore();

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onLogin = async (data: LoginForm) => {
    try {
      const res = await authApi.login({ email: data.email, password: data.password });
      const auth: AuthResponse = res.data;
      setAuth(auth.user, auth.accessToken, auth.refreshToken);
      toast.success(`¡Bienvenido, ${auth.user.firstName}!`);
      onClose();
      onSuccess?.();
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Credenciales incorrectas');
    }
  };

  const onRegister = async (data: RegisterForm) => {
    try {
      const res = await authApi.register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        phone: data.phone,
      });
      const auth: AuthResponse = res.data;
      setAuth(auth.user, auth.accessToken, auth.refreshToken);
      toast.success('¡Cuenta creada! Bienvenido a O\'nel');
      onClose();
      onSuccess?.();
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al crear la cuenta');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center px-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-md border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-gray-500 dark:text-white/40 hover:text-gray-900 dark:text-white hover:bg-white/5 rounded-full transition-colors z-10"
        >
          <X size={18} />
        </button>

        {/* Logo */}
        <div className="flex flex-col items-center pt-8 pb-4">
          <span className="text-4xl mb-2">🌀</span>
          <p className="text-gray-900 dark:text-white font-bold text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>
            O&apos;nel
          </p>
          <p className="text-[#d4751a] text-[10px] tracking-widest uppercase">
            Artesanías Puerto Caicedo
          </p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-white/10 px-6">
          {(['login', 'register'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'flex-1 text-sm font-semibold py-3 border-b-2 transition-colors',
                tab === t
                  ? 'border-[#d4751a] text-[#d4751a]'
                  : 'border-transparent text-gray-500 dark:text-white/40 hover:text-gray-600 dark:text-white/60',
              )}
            >
              {t === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
            </button>
          ))}
        </div>

        <div className="px-6 py-6">
          {/* OAuth buttons */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button className="flex items-center justify-center gap-2 bg-white/5 border border-gray-200 dark:border-white/10 hover:border-gray-200 dark:border-white/20 rounded-xl py-2.5 text-gray-900 dark:text-white text-sm font-medium transition-colors">
              <span className="text-lg">G</span>
              Google
            </button>
            <button className="flex items-center justify-center gap-2 bg-blue-600/10 border border-blue-600/30 hover:border-blue-500/50 rounded-xl py-2.5 text-blue-400 text-sm font-medium transition-colors">
              <span className="text-lg">f</span>
              Facebook
            </button>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-gray-400 dark:text-white/30 text-xs">o continúa con email</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Login Form */}
          {tab === 'login' && (
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
              <Field
                label="Email"
                icon={Mail}
                type="email"
                placeholder="tu@email.com"
                error={loginForm.formState.errors.email?.message}
                {...loginForm.register('email')}
              />
              <Field
                label="Contraseña"
                icon={Lock}
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                showToggle
                onToggle={() => setShowPass(!showPass)}
                error={loginForm.formState.errors.password?.message}
                {...loginForm.register('password')}
              />

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-3.5 h-3.5 accent-[#d4751a]"
                    {...loginForm.register('rememberMe')}
                  />
                  <span className="text-gray-500 dark:text-white/40 text-xs">Recordarme</span>
                </label>
                <button type="button" className="text-[#d4751a] text-xs hover:underline">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              <button
                type="submit"
                disabled={loginForm.formState.isSubmitting}
                className="w-full bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
              >
                {loginForm.formState.isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : null}
                Iniciar Sesión
              </button>

              <p className="text-center text-gray-500 dark:text-white/40 text-xs pt-1">
                ¿No tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => setTab('register')}
                  className="text-[#d4751a] hover:underline"
                >
                  Regístrate gratis
                </button>
              </p>
            </form>
          )}

          {/* Register Form */}
          {tab === 'register' && (
            <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Nombre"
                  icon={User}
                  placeholder="Ana"
                  error={registerForm.formState.errors.firstName?.message}
                  {...registerForm.register('firstName')}
                />
                <Field
                  label="Apellido"
                  icon={User}
                  placeholder="Martínez"
                  error={registerForm.formState.errors.lastName?.message}
                  {...registerForm.register('lastName')}
                />
              </div>
              <Field
                label="Email"
                icon={Mail}
                type="email"
                placeholder="tu@email.com"
                error={registerForm.formState.errors.email?.message}
                {...registerForm.register('email')}
              />
              <Field
                label="Teléfono (opcional)"
                icon={Phone}
                type="tel"
                placeholder="+57 300 000 0000"
                error={registerForm.formState.errors.phone?.message}
                {...registerForm.register('phone')}
              />
              <Field
                label="Contraseña"
                icon={Lock}
                type={showPass ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                showToggle
                onToggle={() => setShowPass(!showPass)}
                error={registerForm.formState.errors.password?.message}
                {...registerForm.register('password')}
              />
              <Field
                label="Confirmar contraseña"
                icon={Lock}
                type={showConfirmPass ? 'text' : 'password'}
                placeholder="Repite la contraseña"
                showToggle
                onToggle={() => setShowConfirmPass(!showConfirmPass)}
                error={registerForm.formState.errors.confirmPassword?.message}
                {...registerForm.register('confirmPassword')}
              />

              <button
                type="submit"
                disabled={registerForm.formState.isSubmitting}
                className="w-full bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-1 disabled:opacity-70"
              >
                {registerForm.formState.isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : null}
                Crear Cuenta
              </button>

              <p className="text-center text-gray-500 dark:text-white/40 text-xs">
                ¿Ya tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => setTab('login')}
                  className="text-[#d4751a] hover:underline"
                >
                  Inicia sesión
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
