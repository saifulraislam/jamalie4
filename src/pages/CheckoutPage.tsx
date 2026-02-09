import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      navigate("/order-success");
    }, 600);
  };

  return (
    <main className="page">
      <section className="card">
        <header className="card__header">
          <p className="eyebrow">Jamaliè Atelier</p>
          <h1>Secure Checkout</h1>
          <p className="muted">
            Confirm your order details and complete your purchase with confidence.
          </p>
        </header>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Full name</span>
            <input type="text" name="fullName" placeholder="Avery Laurent" required />
          </label>
          <label className="field">
            <span>Email address</span>
            <input type="email" name="email" placeholder="avery@jamalie.com" required />
          </label>
          <label className="field">
            <span>Shipping address</span>
            <input
              type="text"
              name="address"
              placeholder="12 Rue de l'Amour, Paris"
              required
            />
          </label>

          <button className="button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Placing order..." : "Place order"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default CheckoutPage;
