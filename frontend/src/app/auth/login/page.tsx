'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import type { AuthResponse } from '@/types';

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof schema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const { isAuthenticated, setAuth } = useAuthStore();
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (isAuthenticated) router.replace(redirect);
  }, [isAuthenticated]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: LoginForm) => {
    try {
      const res = await authApi.login({ email: data.email, password: data.password });
      const auth: AuthResponse = res.data;
      setAuth(auth.user, auth.accessToken, auth.refreshToken);
      toast.success(`¡Bienvenido, ${auth.user.firstName}!`);
      router.push(redirect);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Credenciales incorrectas');
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#d4751a]/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-[#d4751a]/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          {/* Top gradient bar */}
          <div
            className="h-1 w-full"
            style={{ background: 'linear-gradient(90deg, #e63946, #f4a261, #e9c46a, #2a9d8f, #6a0572)' }}
          />

          <div className="p-8">
            {/* Logo */}
            <div className="text-center mb-8">
              <span className="text-4xl block mb-2">🌀</span>
              <h1
                className="text-gray-900 dark:text-white text-2xl font-bold"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                O&apos;nel
              </h1>
              <p className="text-[#d4751a] text-[10px] tracking-widest uppercase mt-0.5">
                Artesanías Puerto Caicedo Putumayo
              </p>
            </div>

            <h2
              className="text-gray-900 dark:text-white text-xl font-bold mb-1"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Iniciar Sesión
            </h2>
            <p className="text-gray-500 dark:text-white/40 text-sm mb-6">Bienvenido de vuelta</p>

            {/* OAuth */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button className="flex items-center justify-center gap-2 bg-white/5 border border-gray-200 dark:border-white/10 hover:border-gray-200 dark:border-white/20 rounded-xl py-2.5 text-gray-900 dark:text-white text-sm font-medium transition-colors">
                <span className="font-bold text-base">G</span>
                Google
              </button>
              <button className="flex items-center justify-center gap-2 bg-blue-600/10 border border-blue-600/30 hover:border-blue-500/50 rounded-xl py-2.5 text-blue-400 text-sm font-medium transition-colors">
                <span className="font-bold text-base">f</span>
                Facebook
              </button>
            </div>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-gray-400 dark:text-white/30 text-xs">o con email</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" />
                  <input
                    type="email"
                    placeholder="tu@email.com"
                    className={cn(
                      'w-full bg-gray-50 dark:bg-[#1a0f07] border rounded-xl pl-9 pr-4 py-2.5 text-gray-900 dark:text-white text-sm placeholder-white/20 focus:outline-none transition-colors',
                      errors.email ? 'border-red-500/50' : 'border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50',
                    )}
                    {...register('email')}
                  />
                </div>
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">Contraseña</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    className={cn(
                      'w-full bg-gray-50 dark:bg-[#1a0f07] border rounded-xl pl-9 pr-10 py-2.5 text-gray-900 dark:text-white text-sm placeholder-white/20 focus:outline-none transition-colors',
                      errors.password ? 'border-red-500/50' : 'border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50',
                    )}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 hover:text-gray-600 dark:text-white/60"
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-3.5 h-3.5 accent-[#d4751a]" {...register('rememberMe')} />
                  <span className="text-gray-500 dark:text-white/40 text-xs">Recordarme</span>
                </label>
                <button type="button" className="text-[#d4751a] text-xs hover:underline">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-[#d4751a]/20 disabled:opacity-70 mt-2"
              >
                {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                Iniciar Sesión
              </button>
            </form>

            <p className="text-center text-gray-500 dark:text-white/40 text-sm mt-6">
              ¿No tienes cuenta?{' '}
              <Link href="/auth/registro" className="text-[#d4751a] hover:underline font-medium">
                Regístrate gratis
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-gray-300 dark:text-white/20 text-xs mt-4">
          <Link href="/" className="hover:text-gray-500 dark:text-white/40 transition-colors">
            ← Volver a la tienda
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#d4751a] border-t-transparent rounded-full animate-spin" />
      </main>
    }>
      <LoginContent />
    </Suspense>
  );
}
