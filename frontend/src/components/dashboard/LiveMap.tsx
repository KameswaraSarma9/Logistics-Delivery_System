import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion } from 'framer-motion';
import { getSocket } from '../../services/socket';

// Leaflet's default marker icons reference image files that don't resolve
// correctly under Vite's bundler, so we rebuild them from CDN URLs.
const pickupIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [22, 36],
  iconAnchor: [11, 36],
});

const dropIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconSize: [26, 42],
  iconAnchor: [13, 42],
});

const agentDivIcon = L.divIcon({
  className: '',
  html: `<div class="agent-marker">🚴</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

interface LatLng {
  lat: number;
  lng: number;
}

interface LiveMapProps {
  orderId: string;
  pickup: LatLng & { address?: string };
  drop: LatLng & { address?: string };
  initialAgentLocation?: LatLng | null;
}

// Recenters/fits the map whenever the set of points changes, so the route
// stays framed even as the agent marker moves around.
const FitBounds = ({ points }: { points: LatLng[] }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length < 2) return;
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [JSON.stringify(points), map]);
  return null;
};

const LiveMap = ({ orderId, pickup, drop, initialAgentLocation }: LiveMapProps) => {
  const [agentLocation, setAgentLocation] = useState<LatLng | null>(initialAgentLocation || null);
  const markerRef = useRef<L.Marker>(null);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.emit('order:watch', orderId);

    const handleLocation = (data: { lat: number; lng: number }) => {
      setAgentLocation({ lat: data.lat, lng: data.lng });
    };

    socket.on('agent:location', handleLocation);

    return () => {
      socket.emit('order:unwatch', orderId);
      socket.off('agent:location', handleLocation);
    };
  }, [orderId]);

  const center = agentLocation || pickup;
  const routePoints = [pickup, ...(agentLocation ? [agentLocation] : []), drop];

  return (
    <div className="rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 relative">
      <style>{`
        .agent-marker {
          font-size: 22px;
          filter: drop-shadow(0 2px 3px rgba(0,0,0,0.3));
        }
      `}</style>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={13}
        style={{ height: '320px', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={routePoints} />

        <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon}>
          <Popup>Pickup: {pickup.address || 'Pickup location'}</Popup>
        </Marker>
        <Marker position={[drop.lat, drop.lng]} icon={dropIcon}>
          <Popup>Drop: {drop.address || 'Drop location'}</Popup>
        </Marker>

        {agentLocation && (
          <Marker ref={markerRef} position={[agentLocation.lat, agentLocation.lng]} icon={agentDivIcon}>
            <Popup>Delivery agent — live location</Popup>
          </Marker>
        )}

        <Polyline
          positions={routePoints.map((p) => [p.lat, p.lng]) as [number, number][]}
          pathOptions={{ color: '#2563eb', weight: 3, dashArray: '6 6' }}
        />
      </MapContainer>

      <motion.div
        className="absolute top-3 right-3 bg-white dark:bg-gray-900 rounded-full px-3 py-1 text-xs font-medium shadow flex items-center gap-1.5"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
        {agentLocation ? 'Live tracking' : 'Waiting for agent location'}
      </motion.div>
    </div>
  );
};

export default LiveMap;
