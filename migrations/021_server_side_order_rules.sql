-- EasyTrack: move order business rules into the database.
--   1. Bill numbers come from a sequence (no client-side random/timestamp tags)
--   2. Line-item price cap (price per unit must be > 0 and <= products.unit_price)
--   3. place_order(): atomic order placement (bill + items + price locks in one transaction)
-- The credit-limit check is already enforced by trigger trg_enforce_credit_limit (002),
-- which fires on the transactions insert performed inside place_order().

-- 1. Bill numbers ---------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS bill_number_seq START 1;

CREATE OR REPLACE FUNCTION next_bill_number()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 'ET-' || to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYY') || '-' ||
         lpad(nextval('bill_number_seq')::text, 6, '0');
$$;

GRANT EXECUTE ON FUNCTION next_bill_number() TO authenticated;

-- Unique bill numbers, but only if existing data allows it (skip safely otherwise)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM transactions GROUP BY bill_number HAVING count(*) > 1
  ) THEN
    CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_bill_number_unique
      ON transactions (bill_number);
  ELSE
    RAISE NOTICE 'Duplicate bill_number values exist; unique index not created.';
  END IF;
END $$;

-- 2. Price cap on new line items -------------------------------------------
CREATE OR REPLACE FUNCTION enforce_item_price_cap()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_mrp NUMERIC;
BEGIN
  IF NEW.quantity IS NULL OR NEW.quantity <= 0 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  SELECT unit_price INTO v_mrp FROM products WHERE id = NEW.product_id;
  IF v_mrp IS NULL THEN
    RAISE EXCEPTION 'unknown_product';
  END IF;

  IF NEW.total_price IS NULL OR NEW.total_price <= 0
     OR (NEW.total_price / NEW.quantity) > v_mrp + 0.005 THEN
    RAISE EXCEPTION 'invalid_price';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_item_price_cap ON transaction_items;
CREATE TRIGGER trg_enforce_item_price_cap
  BEFORE INSERT ON transaction_items
  FOR EACH ROW
  EXECUTE FUNCTION enforce_item_price_cap();

-- 3. Atomic, idempotent order placement ------------------------------------
-- p_items: [{ "product_id": "<uuid>", "quantity": 2, "price": 45.5 }, ...]
-- p_client_ref: optional idempotency key (used by the offline queue) - replaying the
-- same key returns the original order instead of creating a duplicate.
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS client_ref TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_client_ref
  ON transactions (client_ref) WHERE client_ref IS NOT NULL;

CREATE OR REPLACE FUNCTION place_order(p_shop_id UUID, p_items JSONB, p_client_ref TEXT DEFAULT NULL)
RETURNS JSONB
LANGUAGE plpgsql
AS $$
DECLARE
  v_employee  TEXT;
  v_tx_id     UUID;
  v_bill_no   TEXT;
  v_total     NUMERIC := 0;
  v_item      JSONB;
  v_qty       INT;
  v_price     NUMERIC;
  v_mrp       NUMERIC;
  v_pid       UUID;
  v_existing  RECORD;
BEGIN
  IF p_client_ref IS NOT NULL THEN
    SELECT id, bill_number, bill_amount INTO v_existing FROM transactions WHERE client_ref = p_client_ref;
    IF FOUND THEN
      RETURN jsonb_build_object('id', v_existing.id, 'bill_number', v_existing.bill_number,
                                'bill_amount', v_existing.bill_amount, 'duplicate', true);
    END IF;
  END IF;

  SELECT full_name INTO v_employee FROM profiles WHERE id = auth.uid();
  IF v_employee IS NULL THEN
    RAISE EXCEPTION 'profile_not_found';
  END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'empty_order';
  END IF;

  -- Validate every line and compute the total from server-side data
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_pid   := (v_item->>'product_id')::uuid;
    v_qty   := (v_item->>'quantity')::int;
    v_price := (v_item->>'price')::numeric;
    SELECT unit_price INTO v_mrp FROM products WHERE id = v_pid;
    IF v_mrp IS NULL THEN RAISE EXCEPTION 'unknown_product'; END IF;
    IF v_qty IS NULL OR v_qty <= 0 THEN RAISE EXCEPTION 'invalid_quantity'; END IF;
    IF v_price IS NULL OR v_price <= 0 OR v_price > v_mrp + 0.005 THEN
      RAISE EXCEPTION 'invalid_price';
    END IF;
    v_total := v_total + v_price * v_qty;
  END LOOP;

  v_bill_no := next_bill_number();

  -- Credit limit is enforced by the trg_enforce_credit_limit trigger on this insert
  INSERT INTO transactions (bill_number, shop_id, employee_name, status, bill_amount, client_ref)
  VALUES (v_bill_no, p_shop_id, v_employee, 'draft', v_total, p_client_ref)
  RETURNING id INTO v_tx_id;

  INSERT INTO transaction_items (transaction_id, product_id, quantity, total_price)
  SELECT v_tx_id,
         (i->>'product_id')::uuid,
         (i->>'quantity')::int,
         (i->>'price')::numeric * (i->>'quantity')::int
    FROM jsonb_array_elements(p_items) AS i;

  -- Lock the negotiated price for products this shop has no price for yet
  INSERT INTO shop_product_prices (shop_id, product_id, price)
  SELECT p_shop_id, (i->>'product_id')::uuid, (i->>'price')::numeric
    FROM jsonb_array_elements(p_items) AS i
  ON CONFLICT (shop_id, product_id) DO NOTHING;

  RETURN jsonb_build_object('id', v_tx_id, 'bill_number', v_bill_no, 'bill_amount', v_total);
END;
$$;

GRANT EXECUTE ON FUNCTION place_order(UUID, JSONB, TEXT) TO authenticated;
