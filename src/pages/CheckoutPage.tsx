import { type FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type CustomerDetails = {
  name: string;
  phone: string;
  address: string;
};

type CodOrderPayload = {
  customer: CustomerDetails;
  products: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  totalPrice: number;
  paymentMethod: "COD";
  submittedAt: string;
};

const CHECKOUT_FORM_NAME = "cod-order";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items, clearCart } = useCart();
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: "",
    phone: "",
    address: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalPrice = useMemo(
    () => items.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0),
    [items],
  );

  const orderPayload = useMemo<CodOrderPayload>(
    () => ({
      customer,
      products: items.map((item: CartItem) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
      totalPrice,
      paymentMethod: "COD",
      submittedAt: new Date().toISOString(),
    }),
    [customer, items, totalPrice],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const body = new URLSearchParams({
      "form-name": CHECKOUT_FORM_NAME,
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      order: JSON.stringify(orderPayload),
    }).toString();

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      });

      if (!response.ok) {
        throw new Error("Unable to submit the order.");
      }

      clearCart();
      navigate("/order-confirmation", { state: { order: orderPayload } });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while submitting your order.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-semibold">Checkout</h1>
          <p className="mt-2 text-sm text-slate-600">
            Complete your order with cash on delivery. We will confirm your order by phone.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <form
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            name={CHECKOUT_FORM_NAME}
            data-netlify="true"
            onSubmit={handleSubmit}
          >
            <input type="hidden" name="form-name" value={CHECKOUT_FORM_NAME} />

            <div className="grid gap-4">
              <label className="text-sm font-medium text-slate-700" htmlFor="name">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2"
                value={customer.name}
                onChange={(event) =>
                  setCustomer((prev) => ({ ...prev, name: event.target.value }))
                }
              />
            </div>

            <div className="mt-4 grid gap-4">
              <label className="text-sm font-medium text-slate-700" htmlFor="phone">
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2"
                value={customer.phone}
                onChange={(event) =>
                  setCustomer((prev) => ({ ...prev, phone: event.target.value }))
                }
              />
            </div>

            <div className="mt-4 grid gap-4">
              <label className="text-sm font-medium text-slate-700" htmlFor="address">
                Delivery address
              </label>
              <textarea
                id="address"
                name="address"
                rows={4}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2"
                value={customer.address}
                onChange={(event) =>
                  setCustomer((prev) => ({ ...prev, address: event.target.value }))
                }
              />
            </div>

            {error ? (
              <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || items.length === 0}
              className="mt-6 w-full rounded-full bg-black px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSubmitting ? "Submitting order..." : "Place COD order"}
            </button>
          </form>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              {items.map((item: CartItem) => (
                <li key={item.id} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-medium">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
              <span className="font-medium text-slate-700">Total</span>
              <span className="text-base font-semibold">{formatCurrency(totalPrice)}</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
