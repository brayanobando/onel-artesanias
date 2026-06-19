'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';

const INFO = [
  {
    icon: MapPin,
    label: 'Ubicación',
    value: 'Puerto Caicedo, Putumayo, Colombia',
  },
  {
    icon: Mail,
    label: 'Correo',
    value: 'contacto@onel.com.co',
  },
  {
    icon: Phone,
    label: 'WhatsApp',
    value: '+57 300 000 0000',
  },
];

export default function ContactoPage() {
  const [form, setForm] = useState({ nombre: '', email: '', asunto: '', mensaje: '' });
  const [enviado, setEnviado] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulación de envío (aquí puedes conectar a un endpoint real)
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setEnviado(true);
  };

  return (
    <main className="min-h-screen pt-24 pb-20">

      {/* Hero */}
      <section className="relative py-16 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#d4751a]/8 to-transparent pointer-events-none" />
        <div className="relative max-w-2xl mx-auto">
          <span className="text-5xl mb-5 block">✉️</span>
          <h1
            className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Contáctanos
          </h1>
          <p className="text-gray-600 dark:text-white/60 text-lg">
            ¿Tienes preguntas sobre un pedido, quieres convertirte en artesano
            o simplemente quieres saludarnos? Escríbenos.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8 grid md:grid-cols-5 gap-10">

        {/* Info lateral */}
        <aside className="md:col-span-2 space-y-5">
          {INFO.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-4 bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#d4751a]/15 flex items-center justify-center shrink-0">
                <item.icon size={18} className="text-[#d4751a]" />
              </div>
              <div>
                <p className="text-gray-500 dark:text-white/40 text-xs mb-0.5">{item.label}</p>
                <p className="text-gray-900 dark:text-white text-sm font-medium">{item.value}</p>
              </div>
            </div>
          ))}

          <div className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-2xl p-5">
            <p className="text-gray-500 dark:text-white/40 text-xs mb-2">Horario de atención</p>
            <p className="text-gray-900 dark:text-white text-sm">Lunes a viernes</p>
            <p className="text-[#d4751a] text-sm font-semibold">8:00 am – 5:00 pm</p>
          </div>
        </aside>

        {/* Formulario */}
        <div className="md:col-span-3">
          {enviado ? (
            <div className="h-full flex flex-col items-center justify-center text-center bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-3xl p-12">
              <CheckCircle size={48} className="text-[#d4751a] mb-4" />
              <h2
                className="text-2xl font-bold text-gray-900 dark:text-white mb-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                ¡Mensaje enviado!
              </h2>
              <p className="text-gray-500 dark:text-white/50 mb-6">
                Gracias por escribirnos. Te responderemos en menos de 24 horas.
              </p>
              <button
                onClick={() => { setEnviado(false); setForm({ nombre: '', email: '', asunto: '', mensaje: '' }); }}
                className="text-[#d4751a] text-sm hover:underline"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white dark:bg-[#130b05] border border-gray-200 dark:border-white/8 rounded-3xl p-8 space-y-5"
            >
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Nombre</label>
                  <input
                    type="text"
                    name="nombre"
                    required
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Tu nombre"
                    className="w-full px-4 py-3 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Correo electrónico</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="tu@email.com"
                    className="w-full px-4 py-3 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Asunto</label>
                <select
                  name="asunto"
                  required
                  value={form.asunto}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-[#d4751a]/60 transition-colors text-sm"
                >
                  <option value="">Selecciona un asunto…</option>
                  <option value="pedido">Consulta sobre un pedido</option>
                  <option value="producto">Información de producto</option>
                  <option value="artesano">Quiero ser artesano</option>
                  <option value="mayorista">Compra mayorista</option>
                  <option value="otro">Otro</option>
                </select>
              </div>

              <div>
                <label className="text-gray-500 dark:text-white/50 text-xs block mb-1.5">Mensaje</label>
                <textarea
                  name="mensaje"
                  required
                  rows={5}
                  value={form.mensaje}
                  onChange={handleChange}
                  placeholder="Escribe tu mensaje aquí…"
                  className="w-full px-4 py-3 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-white/25 focus:outline-none focus:border-[#d4751a]/60 transition-colors text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-[#d4751a] to-[#e8941f] text-gray-900 dark:text-white font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {loading ? (
                  <span className="animate-pulse">Enviando…</span>
                ) : (
                  <>
                    <Send size={16} />
                    Enviar mensaje
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
