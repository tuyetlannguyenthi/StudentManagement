import { BrowserRouter, Routes, Route } from "react-router-dom";

import AdminLayout from "./layouts/AdminLayout";
import UserLayout from "./layouts/UserLayout";

// Pages
import HomePage from "./pages/HomePage";
import Dashboard from "./pages/admin/Dashboard";
import ProductPage from "./pages/admin/products/ProductPage";
import CategoryPage from "./pages/admin/categories/CategoryPage";
import ProductDetailPage from "./pages/admin/products/ProductDetailPage";
import ProductImage from "./pages/admin/ProductImage";
import Brand from "./pages/admin/Brand";
import Users from "./pages/admin/Users";
import Orders from "./pages/admin/Orders";
import Cart from "./pages/admin/Cart";
import Voucher from "./pages/admin/Voucher";
import Wishlist from "./pages/admin/Wishlist";
import Review from "./pages/admin/Review";
import Rarity from "./pages/admin/Rarity";
import Payment from "./pages/admin/Payment";
import Address from "./pages/admin/Address";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* USER FACING ROUTES */}
        <Route path="/" element={<UserLayout />}>
          <Route index element={<HomePage />} />
        </Route>

        {/* ADMIN LAYOUT WRAPPER */}
        <Route path="/admin" element={<AdminLayout />}>
          {/* DASHBOARD */}
          <Route index element={<Dashboard />} />

          {/* MAIN MODULES */}
          <Route path="products" element={<ProductPage />} />
          <Route path="products/:id" element={<ProductDetailPage />} />
          <Route path="categories" element={<CategoryPage />} />
          <Route path="rarity" element={<Rarity />} />
          <Route path="product-images" element={<ProductImage />} />
          <Route path="brands" element={<Brand />} />
          <Route path="users" element={<Users />} />
          <Route path="orders" element={<Orders />} />
          <Route path="cart" element={<Cart />} />
          <Route path="voucher" element={<Voucher />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="review" element={<Review />} />
          <Route path="payment" element={<Payment />} />
          <Route path="address" element={<Address />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}