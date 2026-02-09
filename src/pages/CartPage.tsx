import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';

export const CartPage = () => {
  const { cart, updateQuantity, removeItem } = useCart();

  return (
    <section className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-maroon-500">Your bag</p>
          <h1 className="text-3xl font-playfair text-maroon-900 md:text-4xl">Shopping cart</h1>
          <p className="text-sm text-gray-600">
            Curate your final selection before proceeding to checkout.
          </p>
        </div>
        <Link
          to="/checkout"
          className="rounded-full bg-maroon-700 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-white"
        >
          Checkout
        </Link>
      </header>

      {cart.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-maroon-200 bg-white p-10 text-center text-sm text-gray-600">
          Your cart is empty. Explore the collection to add your favorites.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-4 rounded-2xl border border-maroon-100 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="h-24 w-24 overflow-hidden rounded-xl bg-maroon-50">
                  {item.image?.url ? (
                    <img
                      src={item.image.url}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-500">
                      Image
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-xs uppercase tracking-[0.3em] text-maroon-400">Jamalie</p>
                  <h2 className="text-base font-semibold text-maroon-900">{item.name}</h2>
                  <p className="text-sm text-gray-600">{item.price.formatted_with_symbol}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="h-9 w-9 rounded-full border border-maroon-200 text-sm text-maroon-600"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-maroon-700">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="h-9 w-9 rounded-full border border-maroon-200 text-sm text-maroon-600"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-xs uppercase tracking-wide text-maroon-400"
                >
                  Remove
                </button>
              </motion.div>
            ))}
          </div>
          <div className="h-fit rounded-2xl border border-maroon-100 bg-white p-6">
            <h3 className="text-base font-semibold text-maroon-900">Order summary</h3>
            <div className="mt-4 space-y-3 text-sm text-gray-600">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-maroon-700">
                  {cart.subtotal.formatted_with_symbol}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tax</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="mt-6 block rounded-full bg-maroon-700 px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-white"
            >
              Proceed to checkout
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};
