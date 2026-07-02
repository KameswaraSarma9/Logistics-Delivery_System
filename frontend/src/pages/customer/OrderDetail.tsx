import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import OrderTimeline from '../../components/dashboard/OrderTimeline';
import LiveMap from '../../components/dashboard/LiveMap';
import { CardSkeleton } from '../../components/common/Skeletons';

// Demo coordinates fallback for addresses that don't have lat/lng yet
// (this project doesn't wire up a geocoding call on order creation —
// add one via Google Geocoding API if you want addresses auto-located).
const FALLBACK_CENTER = { lat: 17.385, lng: 78.4867 }; // Hyderabad

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4 max-w-3xl">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!order) {
    return <p className="text-gray-500">Order not found.</p>;
  }

  const pickup = {
    lat: order.pickup.lat || FALLBACK_CENTER.lat,
    lng: order.pickup.lng || FALLBACK_CENTER.lng + 0.02,
    address: order.pickup.address,
  };
  const drop = {
    lat: order.drop.lat || FALLBACK_CENTER.lat + 0.02,
    lng: order.drop.lng || FALLBACK_CENTER.lng - 0.01,
    address: order.drop.address,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <Link to=".." className="text-xs text-brand-600">← Back</Link>
          <h2 className="text-xl font-bold mt-1">Order #{order._id.slice(-6)}</h2>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <LiveMap orderId={order._id} pickup={pickup} drop={drop} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold text-sm mb-4">Delivery Progress</h3>
          <OrderTimeline status={order.status} />
        </div>

        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-sm mb-3">Details</h3>
            <dl className="text-sm space-y-2">
              <div className="flex justify-between">
                <dt className="text-gray-500">Package</dt>
                <dd className="capitalize font-medium">{order.packageType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Distance</dt>
                <dd className="font-medium">{order.distanceKm} km</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">ETA</dt>
                <dd className="font-medium">{order.etaMinutes} min</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Price</dt>
                <dd className="font-medium">₹{order.price}</dd>
              </div>
            </dl>
          </div>

          {order.agent?.user && (
            <div className="card">
              <h3 className="font-semibold text-sm mb-3">Delivery Agent</h3>
              <p className="text-sm font-medium">{order.agent.user.name}</p>
              <p className="text-xs text-gray-500 mt-0.5">{order.agent.user.phone}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default OrderDetail;
