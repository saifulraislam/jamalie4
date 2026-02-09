import { Link } from "react-router-dom";

const OrderSuccessPage = () => {
  return (
    <main className="page">
      <section className="card card--success">
        <p className="eyebrow">Order confirmed</p>
        <h1>Thank you for your purchase</h1>
        <p className="muted">
          Your order has been received and is already being prepared for shipment.
          We will email a tracking update shortly.
        </p>
        <div className="success-actions">
          <Link className="button" to="/checkout">
            Place another order
          </Link>
          <a className="button button--ghost" href="mailto:concierge@jamalie.com">
            Contact concierge
          </a>
        </div>
      </section>
    </main>
  );
};

export default OrderSuccessPage;
