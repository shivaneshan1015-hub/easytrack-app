import { useState } from 'react';
import { notify, confirmDialog } from '../../lib/dialogs';

export default function useShops({ addToast, setIsLoading, supabase }) {
  const [registeredShops, setRegisteredShops] = useState([]);

  const [productsCatalog, setProductsCatalog] = useState([]);

  const [allActiveProducts, setAllActiveProducts] = useState([]);

  const [shopsList, setShopsList] = useState([]);

  const [newShopName, setNewShopName] = useState('');

  const [newShopPhone, setNewShopPhone] = useState('');

  const [newShopAddress, setNewShopAddress] = useState('');

  const [isAddingShop, setIsAddingShop] = useState(false);

  const [capturingGpsFor, setCapturingGpsFor] = useState(null);

  const [selectedShopFilter, setSelectedShopFilter] = useState('all');

  const [shopDirSearch, setShopDirSearch] = useState('');

  const [shopsViewMode, setShopsViewMode] = useState('list');

  const [pricingShopId, setPricingShopId] = useState('');

  const [shopPricingRows, setShopPricingRows] = useState([]);

  const [savingShopPriceFor, setSavingShopPriceFor] = useState(null);

  const [beatPlan, setBeatPlan] = useState([]);

  const [beatNewDay, setBeatNewDay] = useState('1');

  const [beatNewShop, setBeatNewShop] = useState('');

  const [beatNewAgent, setBeatNewAgent] = useState('');

  const [isAddingBeat, setIsAddingBeat] = useState(false);

  async function loadRouteMapLocations() {
      setIsLoading(true);
      const { data } = await supabase.from('shops').select('id, name, phone_number, address, latitude, longitude').order('name', { ascending: true });
      if (data) setRegisteredShops(data);
      setIsLoading(false);
    }

  async function loadMasterProducts() {
      setIsLoading(true);
      const { data } = await supabase.from('products').select('id, name, unit_price, inventory_stock, is_active, low_stock_threshold').order('name', { ascending: true });
      if (data) setProductsCatalog(data);
      setIsLoading(false);
    }

  async function loadShopPrices(shopId) {
      setPricingShopId(shopId);
      if (!shopId) { setShopPricingRows([]); return; }
      
      // Fetch active master products directly to avoid stale/empty local state
      const { data: latestProds } = await supabase
        .from('products')
        .select('id, name, unit_price, is_active')
        .eq('is_active', true)
        .order('name', { ascending: true });

      const activeList = (latestProds && latestProds.length > 0)
        ? latestProds
        : productsCatalog.filter(p => p.is_active);

      const { data: overrides } = await supabase.from('shop_product_prices').select('id, product_id, price').eq('shop_id', shopId);
      const overrideMap = (overrides || []).reduce((m, o) => { m[o.product_id] = o; return m; }, {});
      const rows = activeList.map(p => ({
        productId: p.id,
        name: p.name,
        mrp: p.unit_price,
        overrideId: overrideMap[p.id]?.id || null,
        price: overrideMap[p.id] ? parseFloat(overrideMap[p.id].price) : p.unit_price,
      }));
      setShopPricingRows(rows);
    }

  async function saveShopPrice(row) {
      if (!pricingShopId) return;
      const price = parseFloat(row.price);
      if (!(price > 0)) return notify('Enter a price greater than 0.');
      setSavingShopPriceFor(row.productId);
      const { error } = await supabase.from('shop_product_prices')
        .upsert([{ shop_id: pricingShopId, product_id: row.productId, price }], { onConflict: 'shop_id,product_id' });
      setSavingShopPriceFor(null);
      if (error) return notify('Save failed: ' + error.message);
      addToast(`✅ Price saved for ${row.name}`);
      loadShopPrices(pricingShopId);
    }

  async function resetShopPriceToMrp(row) {
      if (!pricingShopId || !row.overrideId) return;
      if (!(await confirmDialog(`Reset "${row.name}" back to MRP for this shop?`, { danger: true }))) return;
      setSavingShopPriceFor(row.productId);
      const { error } = await supabase.from('shop_product_prices').delete().eq('id', row.overrideId);
      setSavingShopPriceFor(null);
      if (error) return notify('Reset failed: ' + error.message);
      addToast(`✅ Reset to MRP`);
      loadShopPrices(pricingShopId);
    }

  async function loadShops() {
      setIsLoading(true);
      const [{ data: shopsData }, { data: openTx }, { data: partialTx }] = await Promise.all([
        supabase.from('shops').select('*').order('name', { ascending: true }),
        supabase.from('transactions').select('shop_id, bill_amount').in('status', ['draft', 'approved']),
        supabase.from('transactions').select('shop_id, pending_amount').eq('status', 'delivered').gt('pending_amount', 0),
      ]);
      if (shopsData) {
        const withCredit = shopsData.map(shop => {
          const openUsed = (openTx || []).filter(tx => tx.shop_id === shop.id).reduce((s, tx) => s + parseFloat(tx.bill_amount || 0), 0);
          const partialUsed = (partialTx || []).filter(tx => tx.shop_id === shop.id).reduce((s, tx) => s + parseFloat(tx.pending_amount || 0), 0);
          return { ...shop, credit_used: openUsed + partialUsed };
        });
        setShopsList(withCredit);
      }
      setIsLoading(false);
    }

  async function loadBeatPlan() {
      const { data } = await supabase
        .from('beat_plans')
        .select('id, day_of_week, employee_name, shop_id, shops(name)')
        .order('day_of_week', { ascending: true });
      if (data) setBeatPlan(data);
    }

  return {
    allActiveProducts,
    beatNewAgent,
    beatNewDay,
    beatNewShop,
    beatPlan,
    capturingGpsFor,
    isAddingBeat,
    isAddingShop,
    loadBeatPlan,
    loadMasterProducts,
    loadRouteMapLocations,
    loadShopPrices,
    loadShops,
    newShopAddress,
    newShopName,
    newShopPhone,
    pricingShopId,
    productsCatalog,
    registeredShops,
    resetShopPriceToMrp,
    saveShopPrice,
    savingShopPriceFor,
    selectedShopFilter,
    setBeatNewAgent,
    setBeatNewDay,
    setBeatNewShop,
    setCapturingGpsFor,
    setIsAddingBeat,
    setIsAddingShop,
    setNewShopAddress,
    setNewShopName,
    setNewShopPhone,
    setProductsCatalog,
    setSelectedShopFilter,
    setShopDirSearch,
    setShopPricingRows,
    setShopsList,
    setShopsViewMode,
    shopDirSearch,
    shopPricingRows,
    shopsList,
    shopsViewMode,
  };
}
