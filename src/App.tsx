import { NavLink, Route, Routes } from 'react-router-dom';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { useCart } from './context/CartContext';

const NavItem = ({ to, label }: { to: string; label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `text-xs uppercase tracking-[0.3em] transition ${
        isActive ? 'text-maroon-700' : 'text-gray-500 hover:text-maroon-600'
      }`
    }
  >
    {label}
  </NavLink>
);

export const App = () => {
  const { cart } = useCart();

  return (
    <div className="min-h-screen bg-[#faf7f5] text-gray-900">
      <header className="sticky top-0 z-10 border-b border-maroon-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-maroon-400">Jamalie</p>
            <p className="text-xl font-playfair text-maroon-900">Atelier Boutique</p>
          </div>
          <nav className="flex items-center gap-6">
            <NavItem to="/" label="Shop" />
            <NavItem to="/cart" label={`Cart (${cart.items.length})`} />
            <NavItem to="/checkout" label="Checkout" />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-10 px-6 py-10">
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route
            path="*"
            element={
              <div className="rounded-2xl border border-maroon-100 bg-white p-10 text-center text-sm text-gray-600">
                The page you are looking for does not exist.
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="border-t border-maroon-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-gray-500 md:flex-row md:items-center md:justify-between">
          <p>© 2024 Jamalie Atelier. Crafted with timeless elegance.</p>
          <div className="flex gap-4 text-xs uppercase tracking-[0.3em] text-maroon-400">
            <span>Netlify ready</span>
            <span>Jamstack</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
