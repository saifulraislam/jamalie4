import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { commerce, hasCommerceKey } from '../lib/commerce';
import { useCart } from '../context/CartContext';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'US',
  cardNumber: '',
  expiry: '',
  cvc: '',
};

export const CheckoutPage = () => {
  const { cart, clearCart } = useCart();
  const [checkoutToken, setCheckoutToken] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const generateToken = async () => {
      if (!hasCommerceKey || !commerce || !cart.id) return;
      try {
        const response = await commerce.checkout.generateToken(
          cart.id,
          { type: 'cart' },
        );
        setCheckoutToken(response.id);
      } catch {
        setMessage('Unable to generate a checkout token. Please verify your Commerce key.');
      }
    };

    generateToken();
  }, [cart.id]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('processing');
    setMessage(null);

    if (!hasCommerceKey || !commerce || !checkoutToken) {
      setStatus('success');
      setMessage(
        'Checkout captured locally. Connect Commerce + Stripe keys to enable live payments.',
      );
      await clearCart();
      return;
    }

    try {
      await commerce.checkout.capture(checkoutToken, {
        customer: {
          firstname: form.firstName,
          lastname: form.lastName,
          email: form.email,
        },
        shipping: {
          name: `${form.firstName} ${form.lastName}`,
          street: form.address,
          town_city: form.city,
          postal_zip_code: form.postalCode,
          country: form.country,
        },
        fulfillment: {
          shipping_method: 'ship_1',
        },
        payment: {
          gateway: 'stripe',
          stripe: {
            payment_method_id: 'pm_card_visa',
          },
        },
      });
      setStatus('success');
      setMessage('Payment captured! A confirmation email is on its way.');
      await clearCart();
    } catch {
      setStatus('error');
      setMessage('Payment failed. Confirm your Stripe settings and try again.');
    }
  };

  return (
    <section className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-maroon-500">Checkout</p>
        <h1 className="text-3xl font-playfair text-maroon-900 md:text-4xl">
          Complete your order
        </h1>
        <p className="text-sm text-gray-600">
          Secure checkout powered by Commerce.js. Connect your keys to accept live payments.
        </p>
      </header>

      {message && (
        <div
          className={`rounded-lg border p-4 text-sm ${
            status === 'error'
              ? 'border-red-200 bg-red-50 text-red-600'
              : 'border-green-200 bg-green-50 text-green-700'
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 rounded-2xl border border-maroon-100 bg-white p-6"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">
                First name
              </label>
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">
                Last name
              </label>
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">
              Address
            </label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-1">
              <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">City</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">
                Postal code
              </label>
              <input
                name="postalCode"
                value={form.postalCode}
                onChange={handleChange}
                className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="space-y-2 md:col-span-1">
              <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">
                Country
              </label>
              <select
                name="country"
                value={form.country}
                onChange={handleChange}
                className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
              >
                <option value="US">United States</option>
                <option value="GB">United Kingdom</option>
                <option value="FR">France</option>
                <option value="CA">Canada</option>
              </select>
            </div>
          </div>

          <div className="border-t border-maroon-100 pt-6">
            <p className="text-xs uppercase tracking-[0.2em] text-maroon-400">
              Payment details
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">
                  Card number
                </label>
                <input
                  name="cardNumber"
                  value={form.cardNumber}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
                  placeholder="4242 4242 4242 4242"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">
                  Expiry
                </label>
                <input
                  name="expiry"
                  value={form.expiry}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
                  placeholder="MM/YY"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-[0.2em] text-maroon-400">CVC</label>
                <input
                  name="cvc"
                  value={form.cvc}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-maroon-100 px-3 py-2 text-sm"
                  placeholder="123"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={status === 'processing'}
            className="w-full rounded-full bg-maroon-700 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-maroon-800 disabled:cursor-not-allowed disabled:bg-maroon-400"
          >
            {status === 'processing' ? 'Processing...' : 'Place order'}
          </button>
        </motion.form>

        <aside className="h-fit space-y-4 rounded-2xl border border-maroon-100 bg-white p-6 text-sm text-gray-600">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.3em] text-maroon-400">Order summary</p>
            <p className="text-base font-semibold text-maroon-900">{cart.items.length} items</p>
          </div>
          <div className="space-y-3">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <span>{item.name}</span>
                <span className="font-semibold text-maroon-700">
                  {item.price.formatted_with_symbol}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-maroon-100 pt-4">
            <div className="flex items-center justify-between text-base font-semibold text-maroon-900">
              <span>Total</span>
              <span>{cart.subtotal.formatted_with_symbol}</span>
            </div>
            {!hasCommerceKey && (
              <p className="mt-2 text-xs text-maroon-400">
                Add VITE_COMMERCE_PUBLIC_KEY to connect live payments.
              </p>
            )}
            {hasCommerceKey && !checkoutToken && (
              <p className="mt-2 text-xs text-maroon-400">
                Generating checkout token...
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
