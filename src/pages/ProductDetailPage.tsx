import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { commerce, hasCommerceKey } from '../lib/commerce';
import { sampleProducts } from '../data/sampleProducts';
import type { Product } from '../lib/types';
import { useCart } from '../context/CartContext';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const { addToCart } = useCart();

  const fallbackProduct = useMemo(
    () => sampleProducts.find((item) => item.id === id) ?? sampleProducts[0],
    [id],
  );

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setStatus('loading');

      if (hasCommerceKey && commerce) {
        try {
          const response = await commerce.products.retrieve(id);
          setProduct({
            id: response.id,
            name: response.name,
            description: response.description ?? '',
            price: {
              raw: response.price.raw,
              formatted_with_symbol: response.price.formatted_with_symbol,
            },
            image: response.image,
            inventory: response.inventory?.available,
          });
          setStatus('idle');
          return;
        } catch {
          setStatus('error');
        }
      }

      setProduct(fallbackProduct ?? null);
      setStatus('idle');
    };

    fetchProduct();
  }, [fallbackProduct, id]);

  if (!product) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-gray-600">
        Loading product details...
      </div>
    );
  }

  return (
    <section className="space-y-10">
      <Link to="/" className="text-xs uppercase tracking-[0.3em] text-maroon-400">
        ← Back to collection
      </Link>

      {status === 'error' && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          Unable to load Commerce API product. Showing preview data instead.
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="overflow-hidden rounded-3xl bg-maroon-50"
        >
          {product.image?.url ? (
            <img
              src={product.image.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[320px] items-center justify-center text-sm text-gray-500">
              Image coming soon
            </div>
          )}
        </motion.div>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-maroon-400">Limited</p>
            <h1 className="text-3xl font-playfair text-maroon-900 md:text-4xl">
              {product.name}
            </h1>
            <p className="text-base text-gray-600">{product.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-2xl font-semibold text-maroon-700">
              {product.price.formatted_with_symbol}
            </span>
            <span className="rounded-full bg-maroon-100 px-3 py-1 text-xs uppercase tracking-wide text-maroon-600">
              {product.inventory ? `${product.inventory} in stock` : 'Made to order'}
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => addToCart(product, 1)}
              className="flex-1 rounded-full bg-maroon-700 px-5 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-maroon-800"
            >
              Add to cart
            </button>
            <Link
              to="/checkout"
              className="flex-1 rounded-full border border-maroon-200 px-5 py-3 text-center text-sm font-semibold uppercase tracking-wide text-maroon-700 transition hover:bg-maroon-50"
            >
              Checkout
            </Link>
          </div>
          <div className="grid gap-4 rounded-2xl border border-maroon-100 bg-white p-6 text-sm text-gray-600">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-maroon-400">Shipping</p>
              <p>Complimentary express shipping on orders over $250.</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-maroon-400">Craft</p>
              <p>Each piece is finished by artisans in our Paris atelier.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
