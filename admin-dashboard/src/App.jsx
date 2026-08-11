import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import AdminLayout from './components/AdminLayout';

// Admin Pages
import DashboardHome from './pages/admin/DashboardHome';
import Categories from './pages/admin/Categories';
import Orders from './pages/admin/Orders';
import Products from './pages/admin/Products';
import AdminLogin from './pages/admin/Login';
import Banners from './pages/admin/Banners';


// Storefront Pages
import Home from './pages/storefront/Home';
import Cart from './pages/storefront/Cart';
import Checkout from './pages/storefront/Checkout';
import Login from './pages/storefront/Login';
import Register from './pages/storefront/Register';
import AccountOrders from './pages/storefront/AccountOrders';
import StorefrontLayout from './layouts/StorefrontLayout';
import ProductDetail from './pages/storefront/ProductDetail';
import Shop from './pages/storefront/Shop';
// import './App.css';  

// Protected Route Wrapper for Admin
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAdminAuth') === 'true' || JSON.parse(localStorage.getItem('user'))?.role === 'admin';

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />; // <--- Fixed redirection path
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Public Storefront Routes */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/account/orders" element={<AccountOrders />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/shop" element={<Shop />} />
        </Route>

        {/* 2. Admin Login Route */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* 3. Protected Admin Layout & Nested Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="dashboard" element={<DashboardHome />} />
          <Route path="categories" element={<Categories />} />
          <Route path="orders" element={<Orders />} />
          <Route path="products" element={<Products />} />
          <Route path="banners" element={<Banners />} />
        </Route>

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;