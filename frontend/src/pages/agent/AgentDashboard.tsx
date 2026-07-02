import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAgentOrders } from '../../features/orderSlice';
import StatusBadge from '../../components/common/StatusBadge';
import { StatCardSkeleton } from '../../components/common/Skeletons';
import AnimatedCard from '../../components/common/AnimatedCard';
import toast from 'react-hot-toast';

const AgentDashboard = () => {
  const dispatch = useAppDispatch();
  const { orders, loading } = useAppSelector((state) => state.orders);
  const [earnings, setEarnings] = useState<any>(null);
  const [availability, setAvailability] = useState(true);

  useEffect(() => {
    dispatch(fetchAgentOrders({}));
    api.get('/agents/earnings').then((res) => setEarnings(res.data));
    api.get('/agents/me').then((res) => setAvailability(res.data.availability));
  }, [dispatch]);

  const toggleAvailability = async () => {
    const newVal = !availability;
    setAvailability(newVal);
    await api.put('/agents/status', { availability: newVal });
    toast.success(newVal ? "You're now available" : "You're now offline");
  };

  const active = orders.filter((o) => ['accepted', 'picked_up', 'in_transit'].includes(o.status));
  const pending = orders.filter((o) => o.status === 'pending' || o.status === 'accepted');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Agent Dashboard</h2>
        <motion.button
          onClick={toggleAvailability}
          whileTap={{ scale: 0.95 }}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
            availability ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
          }`}
        >
          <span className="relative flex h-2 w-2">
            {availability && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${availability ? 'bg-green-500' : 'bg-gray-400'}`} />
          </span>
          {availability ? 'Available' : 'Offline'}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {!earnings ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <AnimatedCard index={0}>
              <p className="text-sm text-gray-500">Today's Earnings</p>
              <p className="text-2xl font-bold mt-1">₹{Math.round(earnings.todaysEarnings)}</p>
            </AnimatedCard>
            <AnimatedCard index={1}>
              <p className="text-sm text-gray-500">Total Earnings</p>
              <p className="text-2xl font-bold mt-1">₹{Math.round(earnings.totalEarnings)}</p>
            </AnimatedCard>
            <AnimatedCard index={2}>
              <p className="text-sm text-gray-500">Today's Deliveries</p>
              <p className="text-2xl font-bold mt-1">{earnings.todaysDeliveries}</p>
            </AnimatedCard>
            <AnimatedCard index={3}>
              <p className="text-sm text-gray-500">Active Deliveries</p>
              <p className="text-2xl font-bold mt-1">{active.length}</p>
            </AnimatedCard>
          </>
        )}
      </div>

      <div>
        <h3 className="font-semibold mb-3">Assigned Deliveries</h3>
        <div className="space-y-3">
          {loading ? (
            <p className="text-gray-500 text-sm">Loading...</p>
          ) : pending.length === 0 ? (
            <p className="text-gray-500 text-sm">No deliveries assigned right now.</p>
          ) : (
            pending.map((order, i) => (
              <AnimatedCard key={order._id} index={i} className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-sm">{order.pickup.address} → {order.drop.address}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {order.packageType} • ₹{order.price} • ETA {order.etaMinutes} min
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </AnimatedCard>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
