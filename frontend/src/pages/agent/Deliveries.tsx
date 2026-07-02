import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAgentOrders, respondToOrder, updateOrderStatus } from '../../features/orderSlice';
import StatusBadge from '../../components/common/StatusBadge';
import { TableRowSkeleton } from '../../components/common/Skeletons';
import toast from 'react-hot-toast';

const nextStatusMap: Record<string, string> = {
  accepted: 'picked_up',
  picked_up: 'in_transit',
  in_transit: 'delivered',
};

const nextStatusLabel: Record<string, string> = {
  accepted: 'Mark Picked Up',
  picked_up: 'Mark In Transit',
  in_transit: 'Mark Delivered',
};

const Deliveries = () => {
  const [status, setStatus] = useState('');
  const dispatch = useAppDispatch();
  const { orders, loading } = useAppSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchAgentOrders({ status: status || undefined }));
  }, [dispatch, status]);

  const handleRespond = async (id: string, action: 'accept' | 'reject') => {
    const result = await dispatch(respondToOrder({ id, action }));
    if (respondToOrder.fulfilled.match(result)) {
      toast.success(action === 'accept' ? 'Order accepted' : 'Order rejected');
    } else {
      toast.error('Action failed');
    }
  };

  const handleAdvanceStatus = async (id: string, currentStatus: string) => {
    const next = nextStatusMap[currentStatus];
    if (!next) return;
    const result = await dispatch(updateOrderStatus({ id, status: next }));
    if (updateOrderStatus.fulfilled.match(result)) {
      toast.success(`Status updated to ${next.replace('_', ' ')}`);
    } else {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">My Deliveries</h2>
        <select className="input-field w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="accepted">Accepted</option>
          <option value="picked_up">Picked Up</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-800">
              <th className="px-4 py-2">Route</th>
              <th className="px-4 py-2">Customer</th>
              <th className="px-4 py-2">Price</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} columns={5} />)
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  No deliveries found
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
                  <td className="px-4 py-3 space-x-2">
                    {order.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleRespond(order._id, 'accept')}
                          className="text-xs px-2.5 py-1 rounded-lg bg-green-100 text-green-700 font-medium"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRespond(order._id, 'reject')}
                          className="text-xs px-2.5 py-1 rounded-lg bg-red-100 text-red-700 font-medium"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {nextStatusMap[order.status] && (
                      <button
                        onClick={() => handleAdvanceStatus(order._id, order.status)}
                        className="text-xs px-2.5 py-1 rounded-lg bg-brand-50 text-brand-600 font-medium"
                      >
                        {nextStatusLabel[order.status]}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Deliveries;
