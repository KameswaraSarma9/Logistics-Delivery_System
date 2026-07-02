import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAllOrders, assignOrder } from '../../features/orderSlice';
import StatusBadge from '../../components/common/StatusBadge';
import { TableRowSkeleton } from '../../components/common/Skeletons';
import toast from 'react-hot-toast';

const AllOrders = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [agents, setAgents] = useState<any[]>([]);
  const dispatch = useAppDispatch();
  const { orders, loading, pages } = useAppSelector((state) => state.orders);

  useEffect(() => {
    api.get('/agents', { params: { availability: true } }).then((res) => setAgents(res.data));
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      dispatch(fetchAllOrders({ search: search || undefined, status: status || undefined, page }));
    }, 300);
    return () => clearTimeout(timeout);
  }, [dispatch, search, status, page]);

  const handleAssign = async (orderId: string, agentId: string) => {
    if (!agentId) return;
    const result = await dispatch(assignOrder({ id: orderId, agentId }));
    if (assignOrder.fulfilled.match(result)) {
      toast.success('Order assigned to agent');
    } else {
      toast.error('Failed to assign order');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4 gap-3">
        <h2 className="text-xl font-bold">All Orders</h2>
        <div className="flex gap-2">
          <input
            className="input-field w-56"
            placeholder="Search by address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="input-field w-44"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="picked_up">Picked Up</option>
            <option value="in_transit">In Transit</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-800">
              <th className="px-4 py-2">Route</th>
              <th className="px-4 py-2">Customer</th>
              <th className="px-4 py-2">Price</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Assign Agent</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} columns={5} />)
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order._id} className="border-b border-gray-50 dark:border-gray-800/50">
                  <td className="px-4 py-3">
                    {order.pickup.address} → {order.drop.address}
                  </td>
                  <td className="px-4 py-3">{order.customer?.name || '—'}</td>
                  <td className="px-4 py-3">₹{order.price}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3">
                    {order.status === 'pending' ? (
                      <select
                        className="input-field text-xs py-1"
                        defaultValue=""
                        onChange={(e) => handleAssign(order._id, e.target.value)}
                      >
                        <option value="" disabled>
                          Select agent
                        </option>
                        {agents.map((a) => (
                          <option key={a._id} value={a._id}>
                            {a.user?.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-gray-500 text-xs">
                        {order.agent?.user?.name || '—'}
                      </span>
                    )}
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

export default AllOrders;
