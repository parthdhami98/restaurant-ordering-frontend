import { BrowserRouter, Routes, Route } from "react-router-dom";
import MenuPage from "./pages/MenuPage";
import KitchenPage from "./pages/KitchenPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import { CartSync } from "./components/CartSync";

function App() {
  return (
    <BrowserRouter>
      <CartSync />
      <div className="min-h-screen p-4 md:p-6">
        <Routes>
          <Route path="/" element={<MenuPage />} />
          <Route path="/kitchen" element={<KitchenPage />} />
          <Route path="/order/:id" element={<OrderTrackingPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
