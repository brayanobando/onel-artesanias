'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore, SHIPPING_COST_VALUE } from '@/store/cartStore';
import { formatCOP } from '@/lib/utils';

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    subtotal,
    total,
    itemCount,
  } = useCartStore();

  const sub = subtotal();
  const tot = total();
  const count = itemCount();

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeCart}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-[80] w-full max-w-sm  border-l border-gray-200 dark:border-white/10 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-white/10">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-[#d4751a]" />
            <h2
              className="text-gray-900 dark:text-white font-bold text-lg"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Tu carrito
            </h2>
            {count > 0 && (
              <span className="bg-[#d4751a] text-gray-900 dark:text-white text-xs font-bold rounded-full px-2 py-0.5">
                {count}
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="p-1.5 text-gray-500 dark:text-white/50 hover:text-gray-900 dark:text-white hover:bg-white/5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 rounded-full bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/10 flex items-center justify-center mb-4">
                <ShoppingBag size={32} className="text-gray-300 dark:text-white/20" />
              </div>
              <h3
                className="text-gray-900 dark:text-white font-semibold text-lg mb-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Tu carrito está vacío
              </h3>
              <p className="text-gray-500 dark:text-white/40 text-sm mb-6">
                Descubre nuestras artesanías únicas del Pueblo Yanacona
              </p>
              <Link
                href="/tienda"
                onClick={closeCart}
                className="inline-flex items-center gap-2 bg-[#d4751a] hover:bg-[#c06518] text-gray-900 dark:text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-colors"
              >
                Explorar Tienda
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                className="flex gap-3 bg-gray-50 dark:bg-[#1a0f07] border border-gray-200 dark:border-white/8 rounded-xl p-3"
              >
                {/* Product image */}
                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-black/30">
                  {item.product.images?.[0] ? (
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xl">🌀</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p
                    className="text-gray-900 dark:text-white text-sm font-semibold line-clamp-1"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {item.product.name}
                  </p>
                  <p className="text-[#d4751a] text-xs mt-0.5">
                    {item.product.artesano?.firstName} {item.product.artesano?.lastName}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    {/* Quantity controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="w-6 h-6 rounded-md bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-white/70 hover:text-[#d4751a] hover:border-[#d4751a]/40 transition-colors"
                      >
                        <Minus size={10} />
                      </button>
                      <span className="text-gray-900 dark:text-white text-sm font-medium w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="w-6 h-6 rounded-md bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-white/70 hover:text-[#d4751a] hover:border-[#d4751a]/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus size={10} />
                      </button>
                    </div>

                    {/* Price + remove */}
                    <div className="flex items-center gap-2">
                      <span className="text-[#d4751a] text-sm font-bold">
                        {formatCOP(item.product.price * item.quantity)}
                      </span>
                      <button
                        onClick={() => removeItem(item.product.id)}
                        className="text-gray-400 dark:text-white/30 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 dark:border-white/10 px-5 py-5 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-white/50">Subtotal</span>
              <span className="text-gray-900 dark:text-white">{formatCOP(sub)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-white/50">Envío</span>
              <span className="text-gray-900 dark:text-white">{formatCOP(SHIPPING_COST_VALUE)}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-gray-200 dark:border-white/10 pt-3">
              <span className="text-gray-900 dark:text-white">Total</span>
              <span className="text-[#d4751a]">{formatCOP(tot)}</span>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-[#d4751a] to-[#e8941f] hover:from-[#c06518] hover:to-[#d4751a] text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all duration-200 mt-2 shadow-lg shadow-[#d4751a]/20"
            >
              Ir a Checkout
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/carrito"
              onClick={closeCart}
              className="flex items-center justify-center text-gray-500 dark:text-white/40 hover:text-gray-900 dark:text-white text-sm w-full py-1 transition-colors"
            >
              Ver carrito completo
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
