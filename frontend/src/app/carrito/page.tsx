'use client';

import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft, Truck, Shield } from 'lucide-react';
import { useCartStore, SHIPPING_COST_VALUE } from '@/store/cartStore';
import { formatCOP } from '@/lib/utils';

export default function CarritoPage() {
  const { items, removeItem, updateQuantity, clearCart, subtotal, total, itemCount } = useCartStore();

  const sub = subtotal();
  const tot = total();
  const count = itemCount();

  return (
    <main className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <p className="text-[#d4751a] text-xs font-semibold tracking-widest uppercase mb-1">
            Tu selección
          </p>
          <h1
            className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Carrito de compras
          </h1>
          {count > 0 && (
            <p className="text-gray-500 dark:text-white/40 text-sm mt-1">
              {count} {count === 1 ? 'producto' : 'productos'} en tu carrito
            </p>
          )}
        </div>

        {items.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 rounded-full bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 flex items-center justify-center mb-6">
              <ShoppingBag size={36} className="text-gray-300 dark:text-white/20" />
            </div>
            <h2
              className="text-gray-900 dark:text-white text-2xl font-bold mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Tu carrito está vacío
            </h2>
            <p className="text-gray-500 dark:text-white/40 text-sm mb-8 max-w-sm">
              Explora nuestra tienda y descubre artesanías únicas del Pueblo Yanacona de Putumayo.
            </p>
            <Link
              href="/tienda"
              className="inline-flex items-center gap-2 bg-[#d4751a] hover:bg-[#c06518] text-gray-900 dark:text-white font-semibold px-6 py-3 rounded-full transition-colors"
            >
              <ArrowLeft size={16} />
              Explorar Tienda
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart items — left */}
            <div className="lg:col-span-2 space-y-4">
              {/* Clear cart */}
              <div className="flex justify-end">
                <button
                  onClick={clearCart}
                  className="text-gray-400 dark:text-white/30 hover:text-red-400 text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 size={12} />
                  Vaciar carrito
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex gap-5 bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 hover:border-white/12 rounded-2xl p-4 sm:p-5 transition-colors"
                >
                  {/* Product image */}
                  <Link href={`/producto/${item.product.slug}`} className="flex-shrink-0">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-black/30">
                      {item.product.images?.[0] ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🌀</div>
                      )}
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link href={`/producto/${item.product.slug}`}>
                          <h3
                            className="text-gray-900 dark:text-white font-semibold text-base hover:text-[#d4751a] transition-colors line-clamp-2"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                          >
                            {item.product.name}
                          </h3>
                        </Link>
                        <p className="text-[#d4751a] text-xs mt-0.5">
                          {item.product.artesano?.firstName} {item.product.artesano?.lastName}
                        </p>
                        {item.product.category && (
                          <p className="text-gray-400 dark:text-white/30 text-xs mt-0.5">{item.product.category.name}</p>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(item.product.id)}
                        className="flex-shrink-0 p-1.5 text-gray-400 dark:text-white/30 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      {/* Quantity controls */}
                      <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="px-3 py-2 text-gray-600 dark:text-white/60 hover:text-gray-900 dark:text-white hover:bg-white/5 transition-colors"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="px-4 text-gray-900 dark:text-white font-medium text-sm min-w-[2.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                          className="px-3 py-2 text-gray-600 dark:text-white/60 hover:text-gray-900 dark:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      {/* Item total */}
                      <div className="text-right">
                        <p className="text-[#d4751a] font-bold text-lg">
                          {formatCOP(item.product.price * item.quantity)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-gray-400 dark:text-white/30 text-xs">
                            {formatCOP(item.product.price)} c/u
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Continue shopping */}
              <Link
                href="/tienda"
                className="flex items-center gap-2 text-gray-500 dark:text-white/40 hover:text-[#d4751a] text-sm transition-colors mt-2"
              >
                <ArrowLeft size={14} />
                Continuar comprando
              </Link>
            </div>

            {/* Order summary — right */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 rounded-2xl p-6">
                <h2
                  className="text-gray-900 dark:text-white font-bold text-xl mb-6"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Resumen del pedido
                </h2>

                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-white/50">Subtotal ({count} productos)</span>
                    <span className="text-gray-900 dark:text-white">{formatCOP(sub)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-white/50 flex items-center gap-1">
                      <Truck size={12} className="text-[#d4751a]" />
                      Envío estándar
                    </span>
                    <span className="text-gray-900 dark:text-white">{formatCOP(SHIPPING_COST_VALUE)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-white/10 pt-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-900 dark:text-white font-bold text-base">Total</span>
                    <span className="text-[#d4751a] font-bold text-xl">{formatCOP(tot)}</span>
                  </div>
                  <p className="text-gray-400 dark:text-white/30 text-xs mt-1">Impuestos incluidos</p>
                </div>

                <Link
                  href="/checkout"
                  className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-[#d4751a]/20 mb-3"
                >
                  Proceder al checkout
                  <ArrowRight size={16} />
                </Link>

                <div className="flex items-center gap-2 justify-center">
                  <Shield size={12} className="text-gray-400 dark:text-white/30" />
                  <p className="text-gray-400 dark:text-white/30 text-xs">Pago 100% seguro y encriptado</p>
                </div>

                {/* Payment logos */}
                <div className="flex items-center justify-center gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
                  {['Visa', 'MC', 'PSE', 'Wompi'].map((p) => (
                    <div
                      key={p}
                      className="bg-white/5 border border-gray-200 dark:border-white/10 rounded px-2 py-1 text-gray-400 dark:text-white/30 text-[9px] font-bold"
                    >
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
