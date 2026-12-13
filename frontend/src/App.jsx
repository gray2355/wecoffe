import { Routes, Route, Navigate } from 'react-router-dom';
import RouteSeo from './components/RouteSeo';

// Halaman Customer
import Home from './pages/customer/Home';
import Menu from './pages/customer/Menu';
import ProductDetail from './pages/customer/ProductDetail';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import PaymentMethod from './pages/customer/PaymentMethod';
import PaymentSuccess from './pages/customer/PaymentSuccess';
import Orders from './pages/customer/Orders';
import Profile from './pages/customer/Profile';
import AIAssistant from './pages/customer/AIAssistant';

// Login dan Registrasi Customer
import CustomerLogin from './pages/customer/Login';
import Register from './pages/customer/Register';

// Halaman Admin
import AdminLogin from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import AdminOrders from './pages/admin/Orders';
import Products from './pages/admin/Products';
import Categories from './pages/admin/Categories';
import Queues from './pages/admin/Queues';
import Reports from './pages/admin/Reports';
import Users from './pages/admin/Users';
import ActivityLogs from './pages/admin/ActivityLogs';

import ProtectedAdmin from './components/admin/ProtectedAdmin';
import ProtectedCustomer from './components/customer/ProtectedCustomer';

// =====================================
// APLIKASI UTAMA
// =====================================

function App() {
  return (
    <>
      <RouteSeo />
      <Routes>
        {/* =================================
          HALAMAN PUBLIK CUSTOMER
      ================================= */}

        <Route path="/" element={<Home />} />

        <Route path="/menu" element={<Menu />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />

        <Route path="/produk/:id" element={<ProductDetail />} />

        {/* =================================
          LOGIN DAN REGISTRASI CUSTOMER
      ================================= */}

        <Route path="/login" element={<CustomerLogin />} />

        <Route path="/register" element={<Register />} />

        {/* =================================
          HALAMAN CUSTOMER YANG MEMERLUKAN LOGIN
      ================================= */}

        <Route
          path="/keranjang"
          element={
            <ProtectedCustomer>
              <Cart />
            </ProtectedCustomer>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedCustomer>
              <Checkout />
            </ProtectedCustomer>
          }
        />

        <Route
          path="/pembayaran"
          element={
            <ProtectedCustomer>
              <PaymentMethod />
            </ProtectedCustomer>
          }
        />

        <Route
          path="/pembayaran/berhasil"
          element={
            <ProtectedCustomer>
              <PaymentSuccess />
            </ProtectedCustomer>
          }
        />
        <Route
          path="/pesanan"
          element={
            <ProtectedCustomer>
              <Orders />
            </ProtectedCustomer>
          }
        />

        <Route
          path="/profil"
          element={
            <ProtectedCustomer>
              <Profile />
            </ProtectedCustomer>
          }
        />

        {/* =================================
          LOGIN ADMIN
      ================================= */}

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* =================================
          DASHBOARD ADMIN
      ================================= */}

        <Route path="/admin" element={<ProtectedAdmin />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />

          <Route path="dashboard" element={<Dashboard />} />

          <Route path="pesanan" element={<AdminOrders />} />

          <Route path="produk" element={<Products />} />

          <Route path="kategori" element={<Categories />} />

          <Route path="antrean" element={<Queues />} />

          <Route path="pengguna" element={<Users />} />

          <Route path="laporan" element={<Reports />} />

          <Route path="activity-logs" element={<ActivityLogs />} />
        </Route>

        {/* =================================
          HALAMAN TIDAK DITEMUKAN
      ================================= */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
