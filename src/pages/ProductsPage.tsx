import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { commerce, hasCommerceKey } from '../lib/commerce';
import { sampleProducts } from '../data/sampleProducts';
import type { Product } from '../lib/types';
import { useCart } from '../context/CartContext';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      setStatus('loading');
      if (hasCommerceKey && commerce) {
        try {
          const response = await commerce.products.list();
          const formatted = response.data.map((product) => ({
            id: product.id,
            name: product.name,
            description: product.description ?? '',
            price: {
              raw: product.price.raw,
              formatted_with_symbol: product.price.formatted_with_symbol,
            },
            image: product.image,
            inventory: product.inventory?.available,
          }));
          setProducts(formatted);
          setStatus('idle');
          return;
        } catch {
          setStatus('error');
        }
      }

      setProducts(sampleProducts);
      setStatus('idle');
    };

    fetchProducts();
  }, []);

  return (
    <section className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-maroon-500">
            Jamalie Atelier
          </p>
          <h1 className="text-3xl font-playfair text-maroon-900 md:text-4xl">
            Shop the collection
          </h1>
          <p className="max-w-xl text-sm text-gray-600">
            Explore curated silhouettes and handcrafted accessories designed to elevate every
            moment.
          </p>
        </div>
        <div className="rounded-full border border-maroon-200 bg-white px-4 py-2 text-xs uppercase tracking-[0.2em] text-maroon-600">
          {products.length} items
        </div>
      </header>

      {status === 'error' && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          Unable to load Commerce API products. Displaying curated sample products instead.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <motion.div
            key={product.id}
            variants={cardVariants}
            initial="hidden"
            animate="show"
            whileHover={{ y: -6 }}
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-maroon-100 bg-white shadow-sm"
          >
            <Link to={`/products/${product.id}`} className="group">
              <div className="h-56 w-full overflow-hidden bg-maroon-50">
                {product.image?.url ? (
                  <img
                    src={product.image.url}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-500">
                    Image coming soon
                  </div>
                )}
              </div>
            </Link>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.3em] text-maroon-400">Jamalie</p>
                <Link
                  to={`/products/${product.id}`}
                  className="text-lg font-semibold text-maroon-900"
                >
                  {product.name}
                </Link>
              </div>
              <p className="line-clamp-2 text-sm text-gray-600">{product.description}</p>
              <div className="mt-auto flex items-center justify-between">
                <span className="text-sm font-semibold text-maroon-700">
                  {product.price.formatted_with_symbol}
                </span>
                <button
                  onClick={() => addToCart(product, 1)}
                  className="rounded-full bg-maroon-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-maroon-800"
                >
                  Add to cart
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
