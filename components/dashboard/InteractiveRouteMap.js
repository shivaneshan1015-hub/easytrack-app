import dynamic from 'next/dynamic';

const InteractiveRouteMap = dynamic(() => import('../RouteMap'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#64748b' }}>
      Loading Map...
    </div>
  )
});

export default InteractiveRouteMap;
