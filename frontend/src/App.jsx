import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

import AdminLayout from "./layouts/AdminLayout";
import UserLayout from "./layouts/UserLayout";

// User Pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import UserProductDetail from "./pages/user/ProductDetailPage";
import UserCategoryPage from "./pages/user/CategoryPage";
import UserBrandPage from "./pages/user/BrandPage";
import CartPage from "./pages/user/CartPage";
import CheckoutPage from "./pages/user/CheckoutPage";
import PaymentResult from "./pages/user/PaymentResult";

// Admin Pages
import Dashboard from "./pages/admin/Dashboard";
import ProductPage from "./pages/admin/products/ProductPage";
import ProductDetailPage from "./pages/admin/products/ProductDetailPage";
import CategoryPage from "./pages/admin/categories/CategoryPage";
import BrandAdminPage from "./pages/admin/brands/BrandAdminPage";
import Users from "./pages/admin/Users";
import Orders from "./pages/admin/Orders";
import OrderDetailPage from "./pages/admin/OrderDetail";
import Voucher from "./pages/admin/Voucher";
import Review from "./pages/admin/Review";
import Rarity from "./pages/admin/Rarity";
import AdminSetup from "./pages/admin/AdminSetup";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* AUTH */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* USER ROUTES */}
            <Route path="/" element={<UserLayout />}>
              <Route index element={<HomePage />} />
              <Route path="products/:id" element={<UserProductDetail />} />
              <Route path="category/:id" element={<UserCategoryPage />} />
              <Route path="brand/:id" element={<UserBrandPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="payment/result" element={<PaymentResult />} />
            </Route>

            {/* ADMIN ROUTES */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<ProductPage />} />
              <Route path="products/:id" element={<ProductDetailPage />} />
              <Route path="categories" element={<CategoryPage />} />
              <Route path="brands" element={<BrandAdminPage />} />
              <Route path="users" element={<Users />} />
              <Route path="orders" element={<Orders />} />
              <Route path="orders/:id" element={<OrderDetailPage />} />
              <Route path="voucher" element={<Voucher />} />
              <Route path="review" element={<Review />} />
               <Route path="rarity" element={<Rarity />} />
              <Route path="setup" element={<AdminSetup />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}