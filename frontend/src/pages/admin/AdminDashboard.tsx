import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { StatCardSkeleton } from '../../components/common/Skeletons';
import AnimatedCard from '../../components/common/AnimatedCard';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    api.get('/admin/analytics').then((res) => setAnalytics(res.data));
  }, []);

  const stats = analytics
    ? [
        { label: 'Total Orders', value: analytics.totalOrders },
        { label: 'Delivered', value: analytics.deliveredOrders },
        { label: 'Cancelled', value: analytics.cancelledOrders },
        { label: 'Success Rate', value: `${analytics.deliverySuccessRate}%` },
        { label: 'Agents', value: analytics.totalAgents },
        { label: 'Revenue', value: `₹${Math.round(analytics.totalRevenue)}` },
      ]
    : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Admin Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {!analytics
          ? Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map((s, i) => (
              <AnimatedCard key={s.label} index={i}>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-xl font-bold mt-1">{s.value}</p>
              </AnimatedCard>
            ))}
      </div>

      {analytics && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          <div className="card">
            <h3 className="font-semibold mb-4 text-sm">Orders (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.dailyOrders}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="_id" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#2563eb"
                  strokeWidth={2}
                  isAnimationActive
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-4 text-sm">Revenue (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.dailyOrders}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="_id" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#1d4ed8" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={800} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
