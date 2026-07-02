import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../features/authSlice';
import { toggleDarkMode } from '../../features/uiSlice';
import { connectSocket, disconnectSocket } from '../../services/socket';
import { upsertOrderFromSocket } from '../../features/orderSlice';
import { addNotification } from '../../features/uiSlice';
import toast from 'react-hot-toast';

const navByRole: Record<string, { to: string; label: string }[]> = {
  customer: [
    { to: '/customer', label: 'Dashboard' },
    { to: '/customer/new-order', label: 'New Delivery' },
    { to: '/customer/orders', label: 'My Orders' },
  ],
  agent: [
    { to: '/agent', label: 'Dashboard' },
    { to: '/agent/deliveries', label: 'Deliveries' },
    { to: '/agent/earnings', label: 'Earnings' },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/orders', label: 'All Orders' },
    { to: '/admin/agents', label: 'Agents' },
    { to: '/admin/users', label: 'Users' },
  ],
};

const DashboardLayout = () => {
  const { user } = useAppSelector((state) => state.auth);
  const darkMode = useAppSelector((state) => state.ui.darkMode);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!user) return;
    const socket = connectSocket(user.token);

    socket.on('order:status', (order) => {
      dispatch(upsertOrderFromSocket(order));
      dispatch(addNotification(`Order ${order._id.slice(-6)} is now ${order.status}`));
      toast.success(`Order ${order._id.slice(-6)}: ${order.status.replace('_', ' ')}`);
    });

    socket.on('order:assigned', (order) => {
      dispatch(upsertOrderFromSocket(order));
      dispatch(addNotification(`New delivery assigned: ${order._id.slice(-6)}`));
      toast(`New delivery assigned!`, { icon: '📦' });
    });

    socket.on('order:new', (order) => {
      dispatch(upsertOrderFromSocket(order));
      dispatch(addNotification(`New order placed: ${order._id.slice(-6)}`));
    });

    return () => {
      disconnectSocket();
    };
  }, [user, dispatch]);

  if (!user) return null;

  const links = navByRole[user.role] || [];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col"
      >
        <div className="p-5 border-b border-gray-100 dark:border-gray-800">
          <h1 className="text-lg font-bold text-brand-600">🚚 LogiTrack</h1>
          <p className="text-xs text-gray-500 mt-1 capitalize">{user.role} Portal</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-600'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:translate-x-0.5'
                }`
              }
              style={{ transition: 'transform 0.15s ease, background-color 0.15s ease' }}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
          <button onClick={() => dispatch(toggleDarkMode())} className="btn-secondary w-full text-sm">
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
          <button onClick={handleLogout} className="btn-secondary w-full text-sm text-red-600">
            Logout
          </button>
        </div>
      </motion.aside>
      <main className="flex-1 p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div />
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Signed in as <span className="font-medium">{user.name}</span>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default DashboardLayout;
