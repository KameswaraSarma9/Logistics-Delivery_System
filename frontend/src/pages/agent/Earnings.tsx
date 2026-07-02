import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAgentOrders } from '../../features/orderSlice';
import { StatCardSkeleton } from '../../components/common/Skeletons';

const Earnings = () => {
  const [earnings, setEarnings] = useState<any>(null);
  const dispatch = useAppDispatch();
  const { orders, loading } = useAppSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchAgentOrders({ status: 'delivered' }));
    api.get('/agents/earnings').then((res) => setEarnings(res.data));
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Earnings</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {!earnings ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <div className="card">
              <p className="text-sm text-gray-500">Total Earnings</p>
              <p className="text-2xl font-bold mt-1">₹{Math.round(earnings.totalEarnings)}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-500">Today's Earnings</p>
              <p className="text-2xl font-bold mt-1">₹{Math.round(earnings.todaysEarnings)}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-500">Total Deliveries</p>
              <p className="text-2xl font-bold mt-1">{earnings.totalDeliveries}</p>
            </div>
          </>
        )}
      </div>

      <div>
        <h3 className="font-semibold mb-3">Delivery History</h3>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-800">
                <th className="px-4 py-2">Route</th>
                <th className="px-4 py-2">Price</th>
                <th className="px-4 py-2">Your Cut (80%)</th>
                <th className="px-4 py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                    No completed deliveries yet
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="border-b border-gray-50 dark:border-gray-800/50">
                    <td className="px-4 py-3">
                      {order.pickup.address} → {order.drop.address}
                    </td>
                    <td className="px-4 py-3">₹{order.price}</td>
                    <td className="px-4 py-3 text-green-600 font-medium">
                      ₹{Math.round(order.price * 0.8)}
                    </td>
                    <td className="px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Earnings;
