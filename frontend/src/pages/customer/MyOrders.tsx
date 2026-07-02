import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyOrders } from '../../features/orderSlice';
import StatusBadge from '../../components/common/StatusBadge';
import { TableRowSkeleton } from '../../components/common/Skeletons';

const statusOptions = ['', 'pending', 'accepted', 'picked_up', 'in_transit', 'delivered', 'cancelled'];

const MyOrders = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { orders, loading, pages } = useAppSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchMyOrders({ status: status || undefined, page }));
  }, [dispatch, status, page]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">My Orders</h2>
        <select
          className="input-field w-48"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {statusOptions.slice(1).map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-800">
              <th className="px-4 py-2">Route</th>
              <th className="px-4 py-2">Package</th>
              <th className="px-4 py-2">Price</th>
              <th className="px-4 py-2">Agent</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} columns={5} />)
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order._id}
                  onClick={() => navigate(`/customer/orders/${order._id}`)}
                  className="border-b border-gray-50 dark:border-gray-800/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
                >
                  <td className="px-4 py-3">
                    {order.pickup.address} → {order.drop.address}
                  </td>
                  <td className="px-4 py-3 capitalize">{order.packageType}</td>
                  <td className="px-4 py-3">₹{order.price}</td>
                  <td className="px-4 py-3">{order.agent?.user?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded-lg text-sm ${
                page === i + 1 ? 'bg-brand-600 text-white' : 'btn-secondary'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
