import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type Address = {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
};

type FormState = {
  name: string;
  phone: string;
  address: Address;
};

const encodeForm = (data: Record<string, string>) =>
  new URLSearchParams(data).toString();

const CheckoutPage = () => {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [formState, setFormState] = useState<FormState>({
    name: "",
    phone: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
    },
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  useEffect(() => {
    const storedItems = localStorage.getItem("checkoutItems");
    if (!storedItems) {
      return;
    }

    try {
      const parsed = JSON.parse(storedItems) as OrderItem[];
      if (Array.isArray(parsed)) {
        setItems(parsed);
      }
    } catch (error) {
      console.error("Unable to parse checkout items", error);
    }
  }, []);

  const total = useMemo(
    () =>
      items.reduce((accumulator, item) => {
        const lineTotal = item.price * item.quantity;
        return accumulator + lineTotal;
      }, 0),
    [items]
  );

  const orderPayload = useMemo(
    () => ({
      customer: {
        name: formState.name,
        phone: formState.phone,
        address: {
          line1: formState.address.line1,
          line2: formState.address.line2,
          city: formState.address.city,
          state: formState.address.state,
          postalCode: formState.address.postalCode,
        },
      },
      items,
      total,
    }),
    [formState, items, total]
  );

  const handleFieldChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    if (name.startsWith("address.")) {
      const field = name.replace("address.", "") as keyof Address;
      setFormState((current) => ({
        ...current,
        address: {
          ...current.address,
          [field]: value,
        },
      }));
      return;
    }

    setFormState((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: encodeForm({
          "form-name": "checkout",
          name: formState.name,
          phone: formState.phone,
          addressLine1: formState.address.line1,
          addressLine2: formState.address.line2,
          city: formState.address.city,
          state: formState.address.state,
          postalCode: formState.address.postalCode,
          order: JSON.stringify(orderPayload),
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to submit checkout form");
      }

      setSubmitMessage("Order submitted! We'll be in touch soon.");
    } catch (error) {
      console.error("Checkout submission failed", error);
      setSubmitMessage("Submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <section className="space-y-8">
        <header>
          <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">
            Checkout
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-neutral-900">
            Complete your order
          </h1>
          <p className="mt-3 text-neutral-600">
            Please confirm your details below to finalize your purchase.
          </p>
        </header>

        <form
          className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm"
          name="checkout"
          data-netlify="true"
          onSubmit={handleSubmit}
        >
          <input type="hidden" name="form-name" value="checkout" />

          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-neutral-700">
              Full name
              <input
                className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-base"
                name="name"
                placeholder="Amina Jamali"
                required
                onChange={handleFieldChange}
                value={formState.name}
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-neutral-700">
              Phone number
              <input
                className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-base"
                name="phone"
                placeholder="+1 (555) 123-4567"
                required
                onChange={handleFieldChange}
                value={formState.phone}
              />
            </label>
          </div>

          <div className="space-y-4">
            <label className="space-y-2 text-sm font-medium text-neutral-700">
              Address line 1
              <input
                className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-base"
                name="address.line1"
                placeholder="123 Rue de Luxe"
                required
                onChange={handleFieldChange}
                value={formState.address.line1}
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-neutral-700">
              Address line 2
              <input
                className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-base"
                name="address.line2"
                placeholder="Suite 4B"
                onChange={handleFieldChange}
                value={formState.address.line2}
              />
            </label>

            <div className="grid gap-5 md:grid-cols-3">
              <label className="space-y-2 text-sm font-medium text-neutral-700">
                City
                <input
                  className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-base"
                  name="address.city"
                  placeholder="Paris"
                  required
                  onChange={handleFieldChange}
                  value={formState.address.city}
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-neutral-700">
                State/Region
                <input
                  className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-base"
                  name="address.state"
                  placeholder="Île-de-France"
                  required
                  onChange={handleFieldChange}
                  value={formState.address.state}
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-neutral-700">
                Postal code
                <input
                  className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-base"
                  name="address.postalCode"
                  placeholder="75001"
                  required
                  onChange={handleFieldChange}
                  value={formState.address.postalCode}
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
            <div className="flex items-center justify-between text-sm font-medium text-neutral-700">
              <span>Order total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <p className="mt-2 text-xs text-neutral-500">
              {items.length
                ? `${items.length} item(s) in your order.`
                : "Your cart is currently empty."}
            </p>
          </div>

          <button
            className="w-full rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white disabled:cursor-not-allowed disabled:bg-neutral-400"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit order"}
          </button>

          {submitMessage ? (
            <p className="text-sm text-neutral-600">{submitMessage}</p>
          ) : null}
        </form>
      </section>
    </main>
  );
};

export default CheckoutPage;
