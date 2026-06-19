'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, User, Phone, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import type { AuthResponse } from '@/types';

const schema = z
  .object({
    firstName: z.string().min(2, 'Mínimo 2 caracteres'),
    lastName: z.string().min(2, 'Mínimo 2 caracteres'),
    email: z.string().email('Email inválido'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Debes aceptar los términos' }) }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof schema>;

export default function RegistroPage() {
  const router = useRouter();
  const { isAuthenticated, setAuth } = useAuthStore();
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (isAuthenticated) router.replace('/');
  }, [isAuthenticated]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: RegisterForm) => {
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
      router.push('/');
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al crear la cuenta');
    }
  };

  const Field = ({
    label,
    name,
    type = 'text',
    placeholder,
    icon: Icon,
    toggleShow,
    onToggle,
    error,
  }: any) => (
    <div>
      <label className="text-gray-600 dark:text-white/60 text-xs font-medium mb-1 block">{label}</label>
      <div className="relative">
        <Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" />
        <input
          type={type}
          placeholder={placeholder}
          className={cn(
            'w-full bg-gray-50 dark:bg-[#1a0f07] border rounded-xl pl-9 py-2.5 text-gray-900 dark:text-white text-sm placeholder-white/20 focus:outline-none transition-colors',
            toggleShow ? 'pr-10' : 'pr-4',
            error ? 'border-red-500/50' : 'border-gray-200 dark:border-white/10 focus:border-[#d4751a]/50',
          )}
          {...register(name)}
        />
        {toggleShow !== undefined && (
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 hover:text-gray-600 dark:text-white/60"
          >
            {!toggleShow ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-[#d4751a]/5 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-[#d4751a]/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          {/* Rainbow top bar */}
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
              Crear cuenta
            </h2>
            <p className="text-gray-500 dark:text-white/40 text-sm mb-6">
              Únete y apoya el arte artesanal colombiano
            </p>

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
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Nombre"
                  name="firstName"
                  placeholder="Ana"
                  icon={User}
                  error={errors.firstName?.message}
                />
                <Field
                  label="Apellido"
                  name="lastName"
                  placeholder="Martínez"
                  icon={User}
                  error={errors.lastName?.message}
                />
              </div>
              <Field
                label="Email"
                name="email"
                type="email"
                placeholder="tu@email.com"
                icon={Mail}
                error={errors.email?.message}
              />
              <Field
                label="Teléfono (opcional)"
                name="phone"
                type="tel"
                placeholder="+57 300 000 0000"
                icon={Phone}
                error={errors.phone?.message}
              />
              <Field
                label="Contraseña"
                name="password"
                type={showPass ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                icon={Lock}
                toggleShow={showPass}
                onToggle={() => setShowPass(!showPass)}
                error={errors.password?.message}
              />
              <Field
                label="Confirmar contraseña"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Repite la contraseña"
                icon={Lock}
                toggleShow={showConfirm}
                onToggle={() => setShowConfirm(!showConfirm)}
                error={errors.confirmPassword?.message}
              />

              <div>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-3.5 h-3.5 accent-[#d4751a] mt-0.5"
                    {...register('acceptTerms')}
                  />
                  <span className="text-gray-500 dark:text-white/40 text-xs leading-relaxed">
                    Acepto los{' '}
                    <Link href="/terminos" className="text-[#d4751a] hover:underline">
                      Términos y condiciones
                    </Link>{' '}
                    y la{' '}
                    <Link href="/privacidad" className="text-[#d4751a] hover:underline">
                      Política de privacidad
                    </Link>
                  </span>
                </label>
                {errors.acceptTerms && (
                  <p className="text-red-400 text-xs mt-1">{errors.acceptTerms.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-[#d4751a]/20 disabled:opacity-70 mt-2"
              >
                {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                Crear cuenta gratis
              </button>
            </form>

            <p className="text-center text-gray-500 dark:text-white/40 text-sm mt-6">
              ¿Ya tienes cuenta?{' '}
              <Link href="/auth/login" className="text-[#d4751a] hover:underline font-medium">
                Inicia sesión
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
