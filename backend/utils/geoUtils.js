// Geo utilities for distance & ETA calculation.
// Uses Haversine formula as a free fallback, and calls Google Maps
// Distance Matrix API when GOOGLE_MAPS_API_KEY is configured for
// more accurate road-distance + traffic-aware ETA.

const https = require('https');

const toRad = (value) => (value * Math.PI) / 180;

// Straight-line distance in KM (fallback / used for pricing base calc)
const haversineDistanceKm = (loc1, loc2) => {
  if (!loc1?.lat || !loc1?.lng || !loc2?.lat || !loc2?.lng) return 5; // default fallback
  const R = 6371;
  const dLat = toRad(loc2.lat - loc1.lat);
  const dLng = toRad(loc2.lng - loc1.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(loc1.lat)) * Math.cos(toRad(loc2.lat)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Calls Google Distance Matrix API if key is present; otherwise falls back
// to Haversine estimate with an assumed average speed.
const getDistanceAndEta = (pickup, drop) => {
  return new Promise((resolve) => {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const fallback = () => {
      const distanceKm = Math.round(haversineDistanceKm(pickup, drop) * 10) / 10;
      const avgSpeedKmh = 25; // urban delivery average
      const etaMinutes = Math.max(10, Math.round((distanceKm / avgSpeedKmh) * 60));
      resolve({ distanceKm, etaMinutes, source: 'haversine-fallback' });
    };

    if (!apiKey || !pickup?.lat || !drop?.lat) {
      return fallback();
    }

    const origin = `${pickup.lat},${pickup.lng}`;
    const destination = `${drop.lat},${drop.lng}`;
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin}&destinations=${destination}&key=${apiKey}`;

    https
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            const element = json?.rows?.[0]?.elements?.[0];
            if (element?.status === 'OK') {
              resolve({
                distanceKm: Math.round((element.distance.value / 1000) * 10) / 10,
                etaMinutes: Math.round(element.duration.value / 60),
                source: 'google-maps',
              });
            } else {
              fallback();
            }
          } catch (e) {
            fallback();
          }
        });
      })
      .on('error', fallback);
  });
};

// Simple price calculator based on package type + distance
const calculatePrice = (packageType, distanceKm, weightKg = 1) => {
  const baseFares = {
    document: 30,
    small: 50,
    medium: 80,
    large: 130,
    fragile: 150,
  };
  const base = baseFares[packageType] || 50;
  const distanceCharge = distanceKm * 8; // per km
  const weightCharge = weightKg > 5 ? (weightKg - 5) * 5 : 0;
  return Math.round(base + distanceCharge + weightCharge);
};

// Naive route optimization: given a list of orders (each with drop coords)
// assigned to one agent, sort them by proximity using nearest-neighbor
// starting from the agent's current location. This is a lightweight
// stand-in for a full VRP solver, good enough to demo on a resume project.
const optimizeRoute = (startLocation, stops) => {
  const remaining = [...stops];
  const route = [];
  let current = startLocation;

  while (remaining.length) {
    let nearestIdx = 0;
    let nearestDist = Infinity;
    remaining.forEach((stop, idx) => {
      const d = haversineDistanceKm(current, stop.location);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = idx;
      }
    });
    const [next] = remaining.splice(nearestIdx, 1);
    route.push(next);
    current = next.location;
  }

  return route;
};

// Smart Dispatch: pick the nearest available agent to a pickup location.
// Given a list of candidate agents (each with currentLocation), returns the
// closest one by straight-line distance. This is deliberately simple (no
// live traffic weighting) so it stays fast and free to run on every order.
const findNearestAgent = (pickupLocation, agents) => {
  let nearest = null;
  let nearestDist = Infinity;

  agents.forEach((agent) => {
    const loc = agent.currentLocation;
    if (!loc?.lat || !loc?.lng) return; // skip agents without a known location
    const dist = haversineDistanceKm(pickupLocation, loc);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = agent;
    }
  });

  // Fallback: if no agent has a live location yet, just take the first
  // available one so dispatch never silently fails in a demo/dev setting.
  if (!nearest && agents.length) {
    nearest = agents[0];
    nearestDist = null;
  }

  return { agent: nearest, distanceKm: nearestDist };
};

module.exports = {
  haversineDistanceKm,
  getDistanceAndEta,
  calculatePrice,
  optimizeRoute,
  findNearestAgent,
};
