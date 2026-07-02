import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAppSelector } from './store/hooks';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/dashboard/DashboardLayout';
import { Unauthorized, NotFound } from './pages/StatusPages';

import CustomerDashboard from './pages/customer/CustomerDashboard';
import NewOrder from './pages/customer/NewOrder';
import MyOrders from './pages/customer/MyOrders';
import OrderDetail from './pages/customer/OrderDetail';

import AgentDashboard from './pages/agent/AgentDashboard';
import Deliveries from './pages/agent/Deliveries';
import Earnings from './pages/agent/Earnings';

import AdminDashboard from './pages/admin/AdminDashboard';
import AllOrders from './pages/admin/AllOrders';
import AgentsPage from './pages/admin/AgentsPage';
import UsersPage from './pages/admin/UsersPage';

const roleHome: Record<string, string> = {
  admin: '/admin',
  agent: '/agent',
  customer: '/customer',
};

const RootRedirect = () => {
  const { user } = useAppSelector((state) => state.auth);
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={roleHome[user.role] || '/login'} replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Customer routes */}
        <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/customer" element={<CustomerDashboard />} />
            <Route path="/customer/new-order" element={<NewOrder />} />
            <Route path="/customer/orders" element={<MyOrders />} />
            <Route path="/customer/orders/:id" element={<OrderDetail />} />
          </Route>
        </Route>

        {/* Agent routes */}
        <Route element={<ProtectedRoute allowedRoles={['agent']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/agent" element={<AgentDashboard />} />
            <Route path="/agent/deliveries" element={<Deliveries />} />
            <Route path="/agent/earnings" element={<Earnings />} />
          </Route>
        </Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/orders" element={<AllOrders />} />
            <Route path="/admin/agents" element={<AgentsPage />} />
            <Route path="/admin/users" element={<UsersPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
