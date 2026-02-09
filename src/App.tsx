import { Navigate, Route, Routes } from "react-router-dom";

import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/checkout" replace />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/order-success" element={<OrderSuccessPage />} />
    </Routes>
  );
};

export default App;
