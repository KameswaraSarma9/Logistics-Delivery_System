import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyOrders } from '../../features/orderSlice';
import StatusBadge from '../../components/common/StatusBadge';
import { StatCardSkeleton, CardSkeleton } from '../../components/common/Skeletons';
import AnimatedCard from '../../components/common/AnimatedCard';

const CustomerDashboard = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { orders, loading } = useAppSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchMyOrders({}));
  }, [dispatch]);

  const active = orders.filter((o) => !['delivered', 'cancelled', 'rejected'].includes(o.status));
  const delivered = orders.filter((o) => o.status === 'delivered');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">My Dashboard</h2>
        <Link to="/customer/new-order" className="btn-primary">
          + New Delivery
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <AnimatedCard index={0}>
              <p className="text-sm text-gray-500">Active Orders</p>
              <p className="text-2xl font-bold mt-1">{active.length}</p>
            </AnimatedCard>
            <AnimatedCard index={1}>
              <p className="text-sm text-gray-500">Delivered</p>
              <p className="text-2xl font-bold mt-1">{delivered.length}</p>
            </AnimatedCard>
            <AnimatedCard index={2}>
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold mt-1">{orders.length}</p>
            </AnimatedCard>
          </>
        )}
      </div>

      <div>
        <h3 className="font-semibold mb-3">Recent Orders</h3>
        <div className="space-y-3">
          {loading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : orders.length === 0 ? (
            <p className="text-gray-500 text-sm">No orders yet. Create your first delivery!</p>
          ) : (
            orders.slice(0, 5).map((order, i) => (
              <AnimatedCard
                key={order._id}
                index={i}
                className="flex justify-between items-center"
                onClick={() => navigate(`/customer/orders/${order._id}`)}
              >
                <div>
                  <p className="font-medium text-sm">{order.pickup.address} → {order.drop.address}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {order.packageType} • ₹{order.price} • {order.distanceKm} km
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

export default CustomerDashboard;
