import { useState } from 'react';
import { notify } from '../../lib/dialogs';

export default function useRoutes({ supabase }) {
  const [routeAgent, setRouteAgent] = useState('');

  const [routeStartMode, setRouteStartMode] = useState('gps');

  const [routeStartCoords, setRouteStartCoords] = useState(null);

  const [customStartLat, setCustomStartLat] = useState('');

  const [customStartLng, setCustomStartLng] = useState('');

  const [isCapturingRouteGps, setIsCapturingRouteGps] = useState(false);

  const [isGeneratingRoute, setIsGeneratingRoute] = useState(false);

  const [optimizedRoute, setOptimizedRoute] = useState([]);

  const [routeTotalDistance, setRouteTotalDistance] = useState(0);

  const captureRouteStartGps = () => {
      setIsCapturingRouteGps(true);
      if (!navigator.geolocation) { notify('GPS not supported'); setIsCapturingRouteGps(false); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => { setRouteStartCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setIsCapturingRouteGps(false); },
        () => { notify('Could not get location'); setIsCapturingRouteGps(false); },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    };

  const calcDistance = (lat1, lng1, lat2, lng2) => {
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLng = (lng2 - lng1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng/2) * Math.sin(dLng/2);
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    };

  const generateOptimizedRoute = async () => {
      if (!routeAgent) return notify('Please select an agent first.');

      // Get start coordinates
      let startLat, startLng;
      if (routeStartMode === 'gps') {
        if (!routeStartCoords) return notify('Please capture your current location first.');
        startLat = routeStartCoords.lat;
        startLng = routeStartCoords.lng;
      } else {
        if (!customStartLat || !customStartLng) return notify('Please enter custom coordinates.');
        startLat = parseFloat(customStartLat);
        startLng = parseFloat(customStartLng);
      }

      setIsGeneratingRoute(true);

      // 1. Try today's beat plan first
      const todayDow = new Date().getDay();
      const { data: beatData } = await supabase
        .from('beat_plans')
        .select('shops(id, name, phone_number, latitude, longitude)')
        .eq('employee_name', routeAgent)
        .eq('day_of_week', todayDow);

      let shops = (beatData || [])
        .map(b => b.shops)
        .filter(s => s && s.latitude && s.longitude);

      // 2. Fetch pending orders for this agent — merge with beat plan and mark shops
      const { data: pendingTx } = await supabase
        .from('transactions')
        .select('shop_id, bill_number, bill_amount')
        .eq('employee_name', routeAgent)
        .eq('status', 'approved');

      const pendingShopIds = new Set((pendingTx || []).map(t => t.shop_id));
      const pendingByShop = {};
      (pendingTx || []).forEach(t => {
        if (!pendingByShop[t.shop_id]) pendingByShop[t.shop_id] = [];
        pendingByShop[t.shop_id].push(t.bill_number);
      });

      // If no beat plan, fall back to pending order shops
      if (shops.length === 0) {
        const shopIds = [...pendingShopIds];
        if (shopIds.length > 0) {
          const { data: shopData } = await supabase
            .from('shops')
            .select('id, name, phone_number, latitude, longitude')
            .in('id', shopIds)
            .not('latitude', 'is', null);
          shops = shopData || [];
        }
      } else {
        // Merge: add any pending-order shops not already in beat plan
        const beatShopIds = new Set(shops.map(s => s.id));
        const extraIds = [...pendingShopIds].filter(id => !beatShopIds.has(id));
        if (extraIds.length > 0) {
          const { data: extraShops } = await supabase
            .from('shops')
            .select('id, name, phone_number, latitude, longitude')
            .in('id', extraIds)
            .not('latitude', 'is', null);
          shops = [...shops, ...(extraShops || [])];
        }
      }

      if (shops.length === 0) {
        setIsGeneratingRoute(false);
        return notify(`No beat plan or pending orders with GPS found for ${routeAgent}.`);
      }

      // Mark each shop with pending order info
      shops = shops.map(s => ({ ...s, pendingBills: pendingByShop[s.id] || [] }));

      // Nearest neighbor algorithm — pending-order shops get a 20% distance bonus
      let remaining = [...shops];
      let route = [];
      let currentLat = startLat;
      let currentLng = startLng;
      let totalDist = 0;

      while (remaining.length > 0) {
        let nearestIdx = 0;
        let nearestDist = Infinity;

        remaining.forEach((shop, i) => {
          let d = calcDistance(currentLat, currentLng, parseFloat(shop.latitude), parseFloat(shop.longitude));
          if (shop.pendingBills?.length > 0) d *= 0.8; // 20% priority boost for pending orders
          if (d < nearestDist) { nearestDist = d; nearestIdx = i; }
        });

        const nearest = remaining[nearestIdx];
        const distFromPrev = calcDistance(currentLat, currentLng, parseFloat(nearest.latitude), parseFloat(nearest.longitude));
        totalDist += distFromPrev;

        route.push({ ...nearest, distanceFromPrev: distFromPrev.toFixed(1) });
        currentLat = parseFloat(nearest.latitude);
        currentLng = parseFloat(nearest.longitude);
        remaining.splice(nearestIdx, 1);
      }

      setOptimizedRoute(route);
      setRouteTotalDistance(totalDist.toFixed(1));
      setIsGeneratingRoute(false);
    };

  const generateGoogleMapsUrl = () => {
      if (optimizedRoute.length === 0) return '#';
      const origin = routeStartCoords ? `${routeStartCoords.lat},${routeStartCoords.lng}` : `${customStartLat},${customStartLng}`;
      const destination = `${optimizedRoute[optimizedRoute.length-1].latitude},${optimizedRoute[optimizedRoute.length-1].longitude}`;
      const waypoints = optimizedRoute.slice(0, -1).map(s => `${s.latitude},${s.longitude}`).join('|');
      return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
    };

  return {
    calcDistance,
    captureRouteStartGps,
    customStartLat,
    customStartLng,
    generateGoogleMapsUrl,
    generateOptimizedRoute,
    isCapturingRouteGps,
    isGeneratingRoute,
    optimizedRoute,
    routeAgent,
    routeStartCoords,
    routeStartMode,
    routeTotalDistance,
    setCustomStartLat,
    setCustomStartLng,
    setRouteAgent,
    setRouteStartMode,
  };
}
