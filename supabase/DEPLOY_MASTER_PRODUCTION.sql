-- ==============================================================================
-- KFS OS / AXIS NITRO - SCRIPT MAESTRO DE PRODUCCIÓN CONSOLIDADO (FASES 1 A 4)
-- Incluye: Esquema Relacional, RPCs ACID (FOR UPDATE estricto), Demurrage, RLS y Realtime
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.kfs_store_states (
    id TEXT PRIMARY KEY,
    db_state JSONB,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 1. TABLA: CLIENTS (Comercios y Negocios en Ecosistema Axis Nitro)
CREATE TABLE IF NOT EXISTS public.clients (
    id TEXT PRIMARY KEY,
    "promotoraId" TEXT,
    company TEXT NOT NULL,
    name TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    rating NUMERIC DEFAULT 5.0,
    "reviewCount" INTEGER DEFAULT 0,
    "kfsFeePercentage" NUMERIC DEFAULT 0.05,
    fee_tier TEXT DEFAULT '5%',
    is_founder BOOLEAN DEFAULT false,
    "kfsFeesOwedUSD" NUMERIC DEFAULT 0,
    "isOnboarded" BOOLEAN DEFAULT false,
    "walletBalanceUSD" NUMERIC DEFAULT 0,
    "salesUSD" NUMERIC DEFAULT 0,
    "pendingPayoutUSD" NUMERIC DEFAULT 0,
    subscription JSONB,
    "storeSettings" JSONB,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kfs_clients (
    id TEXT PRIMARY KEY,
    business_name TEXT,
    wallet_balance_usd NUMERIC DEFAULT 0,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TABLA: CUSTOMERS (Billeteras y Usuarios Finales)
CREATE TABLE IF NOT EXISTS public.customers (
    id TEXT PRIMARY KEY,
    phone TEXT UNIQUE,
    name TEXT NOT NULL,
    email TEXT,
    "walletUSD" NUMERIC DEFAULT 0,
    k_points_balance NUMERIC DEFAULT 0,
    "referralCode" TEXT,
    "referredBy" TEXT,
    avatar TEXT,
    last_demurrage_at TIMESTAMP WITH TIME ZONE,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kfs_customers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    referred_by TEXT,
    kpoints_balance NUMERIC DEFAULT 0,
    last_demurrage_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE IF EXISTS public.customers ADD COLUMN IF NOT EXISTS last_demurrage_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE IF EXISTS public.kfs_customers ADD COLUMN IF NOT EXISTS last_demurrage_at TIMESTAMP WITH TIME ZONE;

-- 3. TABLA: PRODUCTS (Inventario y Catálogo Maestro)
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    "clientId" TEXT NOT NULL,
    name TEXT NOT NULL,
    price NUMERIC NOT NULL,
    cost NUMERIC DEFAULT 0,
    stock INTEGER DEFAULT 0,
    category TEXT DEFAULT 'General',
    barcode TEXT,
    image TEXT,
    "isDigital" BOOLEAN DEFAULT false,
    "isFeatured" BOOLEAN DEFAULT false,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kfs_products (
    id TEXT PRIMARY KEY,
    seller_id TEXT,
    name TEXT NOT NULL,
    price_usd NUMERIC NOT NULL,
    stock INTEGER DEFAULT 0,
    description TEXT,
    image TEXT,
    category TEXT,
    cost_usd NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABLA: TRANSACTIONS (Registro Contable Oficial de Ventas y Cobros)
CREATE TABLE IF NOT EXISTS public.transactions (
    id TEXT PRIMARY KEY,
    "clientId" TEXT NOT NULL,
    "vendedorId" TEXT,
    "customerId" TEXT,
    type TEXT NOT NULL DEFAULT 'SALE',
    amount NUMERIC NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'COMPLETED',
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    items JSONB,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kfs_transactions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    amount_usd NUMERIC NOT NULL,
    currency TEXT DEFAULT 'USD',
    status TEXT DEFAULT 'COMPLETED',
    sender_id TEXT,
    receiver_id TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABLA: ORDERS (Órdenes Web y E-commerce Nitro Market)
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    "productId" TEXT,
    "clientId" TEXT NOT NULL,
    "amountUSD" NUMERIC NOT NULL,
    "subtotalUSD" NUMERIC NOT NULL,
    "ivaUSD" NUMERIC DEFAULT 0,
    "igtfUSD" NUMERIC DEFAULT 0,
    "paymentMethod" TEXT,
    "paymentReference" TEXT,
    "customerPhone" TEXT,
    "customerName" TEXT,
    "customerRif" TEXT,
    "paymentScreenshot" TEXT,
    status TEXT DEFAULT 'pending',
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "kPointsToBurn" NUMERIC DEFAULT 0,
    "appliedCouponCode" TEXT,
    "couponDiscountUSD" NUMERIC DEFAULT 0,
    items JSONB,
    "shippingAddress" TEXT,
    "shippingCoords" JSONB,
    "totalVES" NUMERIC DEFAULT 0,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kfs_orders (
    id TEXT PRIMARY KEY,
    client_id TEXT,
    customer_phone TEXT,
    total_usd NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS items JSONB;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "shippingAddress" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "shippingCoords" JSONB;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "totalVES" NUMERIC DEFAULT 0;

-- 6. TABLA: RIDERS (Logística y Flota Motorizada Nitro Riders)
CREATE TABLE IF NOT EXISTS public.riders (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    "vehicleType" TEXT DEFAULT 'Moto',
    status TEXT DEFAULT 'available',
    "walletBalanceUSD" NUMERIC DEFAULT 0,
    "assignedToBusiness" TEXT,
    "currentLocation" JSONB,
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kfs_riders (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    vehicle_type TEXT,
    earnings NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. TABLA: Z_REPORTS (Cierres de Caja X/Z y Auditoría de Turnos)
CREATE TABLE IF NOT EXISTS public.z_reports (
    id TEXT PRIMARY KEY,
    vendedor_id TEXT,
    client_id TEXT NOT NULL,
    total_usd NUMERIC NOT NULL,
    tx_count INTEGER DEFAULT 0,
    breakdown JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    raw_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. ÍNDICES DE ALTO RENDIMIENTO
CREATE INDEX IF NOT EXISTS idx_products_client ON public.products("clientId");
CREATE INDEX IF NOT EXISTS idx_products_barcode ON public.products(barcode);
CREATE INDEX IF NOT EXISTS idx_transactions_client ON public.transactions("clientId");
CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON public.transactions(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers(phone);
CREATE INDEX IF NOT EXISTS idx_zreports_client ON public.z_reports(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_client ON public.orders("clientId");

-- ==============================================================================
-- 9. FUNCIÓN RPC 1: process_pos_sale (POS Atómico + Bloqueo FOR UPDATE + Puntos)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.process_pos_sale(p_sale_data JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_tx_id TEXT;
    v_client_id TEXT;
    v_vendedor_id TEXT;
    v_customer_phone TEXT;
    v_customer_id TEXT;
    v_payment_method TEXT;
    v_receipt_number TEXT;
    v_total_cents BIGINT;
    v_total_usd NUMERIC;
    v_points_burn NUMERIC;
    v_points_earned NUMERIC;
    v_items JSONB;
    v_item RECORD;
    v_stock INT;
    v_req_qty INT;
    v_prod_id TEXT;
    v_customer_record RECORD;
    v_remaining_stocks JSONB := '{}'::jsonb;
BEGIN
    v_tx_id := COALESCE(p_sale_data->>'transaction_id', 'tx_' || gen_random_uuid());
    v_client_id := p_sale_data->>'client_id';
    v_vendedor_id := p_sale_data->>'vendedor_id';
    v_customer_phone := p_sale_data->>'customer_phone';
    v_customer_id := p_sale_data->>'customer_id';
    v_payment_method := COALESCE(p_sale_data->>'payment_method', 'cash');
    v_receipt_number := COALESCE(p_sale_data->>'receipt_number', 'REC-' || substring(gen_random_uuid()::text from 1 for 6));
    
    v_total_cents := COALESCE((p_sale_data->'amounts'->>'total_usd_cents')::BIGINT, 
                              ROUND(COALESCE((p_sale_data->>'amount_usd')::NUMERIC, 0) * 100));
    v_total_usd := v_total_cents::NUMERIC / 100.0;
    
    v_points_burn := COALESCE((p_sale_data->'points'->>'points_to_burn')::NUMERIC, 0);
    v_points_earned := COALESCE((p_sale_data->'points'->>'points_earned')::NUMERIC, 0);
    v_items := p_sale_data->'items';

    IF v_client_id IS NULL OR v_client_id = '' THEN
        RAISE EXCEPTION 'client_id es obligatorio para registrar la venta en POS';
    END IF;

    IF v_total_cents < 0 OR v_points_burn < 0 OR v_points_earned < 0 THEN
        RAISE EXCEPTION 'Montos o puntos negativos no permitidos en process_pos_sale';
    END IF;

    -- A. VALIDACIÓN Y DESCUENTO DE STOCK CON BLOQUEO PESIMISTA ESTRICTO POR COMERCIO
    IF v_items IS NOT NULL AND jsonb_array_length(v_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_to_recordset(v_items) AS x(product_id TEXT, quantity INT)
        LOOP
            v_prod_id := v_item.product_id;
            v_req_qty := COALESCE(v_item.quantity, 1);
            IF v_req_qty <= 0 THEN
                RAISE EXCEPTION 'Cantidad solicitada inválida (%) para producto %', v_req_qty, v_prod_id;
            END IF;

            SELECT stock INTO v_stock
            FROM public.products
            WHERE id = v_prod_id AND "clientId" = v_client_id
            FOR UPDATE;

            IF FOUND THEN
                IF v_stock IS NOT NULL AND v_stock < v_req_qty THEN
                    RAISE EXCEPTION 'Stock insuficiente para el producto ID %: disponible %, solicitado %', v_prod_id, v_stock, v_req_qty;
                END IF;

                UPDATE public.products
                SET stock = GREATEST(0, stock - v_req_qty)
                WHERE id = v_prod_id AND "clientId" = v_client_id;

                UPDATE public.kfs_products
                SET stock = GREATEST(0, stock - v_req_qty)
                WHERE id = v_prod_id;

                v_remaining_stocks := v_remaining_stocks || jsonb_build_object(v_prod_id, GREATEST(0, v_stock - v_req_qty));
            ELSE
                SELECT stock INTO v_stock
                FROM public.kfs_products
                WHERE id = v_prod_id AND seller_id = v_client_id
                FOR UPDATE;

                IF FOUND AND v_stock IS NOT NULL AND v_stock < v_req_qty THEN
                    RAISE EXCEPTION 'Stock insuficiente para producto legacy ID %: disponible %, solicitado %', v_prod_id, v_stock, v_req_qty;
                ELSIF FOUND THEN
                    UPDATE public.kfs_products
                    SET stock = GREATEST(0, stock - v_req_qty)
                    WHERE id = v_prod_id;
                    v_remaining_stocks := v_remaining_stocks || jsonb_build_object(v_prod_id, GREATEST(0, v_stock - v_req_qty));
                END IF;
            END IF;
        END LOOP;
    END IF;

    -- B. VALIDACIÓN Y ACTUALIZACIÓN ATÓMICA DE PUNTOS DEL CLIENTE
    IF v_customer_phone IS NOT NULL AND v_customer_phone <> '' THEN
        SELECT id, k_points_balance INTO v_customer_record
        FROM public.customers
        WHERE phone = v_customer_phone
        FOR UPDATE;

        IF FOUND THEN
            IF v_points_burn > 0 AND COALESCE(v_customer_record.k_points_balance, 0) < v_points_burn THEN
                RAISE EXCEPTION 'Saldo de Axis Points insuficiente: disponible %, solicitado %', COALESCE(v_customer_record.k_points_balance, 0), v_points_burn;
            END IF;

            UPDATE public.customers
            SET k_points_balance = GREATEST(0, COALESCE(k_points_balance, 0) - v_points_burn) + v_points_earned
            WHERE id = v_customer_record.id;

            UPDATE public.kfs_customers
            SET kpoints_balance = GREATEST(0, COALESCE(kpoints_balance, 0) - v_points_burn) + v_points_earned
            WHERE phone = v_customer_phone;
        END IF;
    END IF;

    -- C. INSERCIÓN DE LA TRANSACCIÓN OFICIAL
    INSERT INTO public.transactions (
        id, "clientId", "vendedorId", "customerId", type, amount, "paymentMethod", status, timestamp, items, raw_data, created_at
    ) VALUES (
        v_tx_id, v_client_id, v_vendedor_id, COALESCE(v_customer_id, v_customer_phone), 'SALE', v_total_usd, v_payment_method, 'COMPLETED', NOW(), v_items, p_sale_data, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        amount = EXCLUDED.amount,
        status = 'COMPLETED',
        raw_data = EXCLUDED.raw_data;

    INSERT INTO public.kfs_transactions (
        id, type, amount_usd, currency, status, sender_id, receiver_id, metadata, created_at
    ) VALUES (
        v_tx_id, 'SALE', v_total_usd, v_payment_method, 'COMPLETED', v_client_id, COALESCE(v_customer_id, v_customer_phone), p_sale_data, NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    -- D. ACTUALIZACIÓN DE MÉTRICAS EN CLIENTS
    UPDATE public.clients
    SET "salesUSD" = COALESCE("salesUSD", 0) + v_total_usd
    WHERE id = v_client_id;

    RETURN jsonb_build_object(
        'success', true,
        'transaction_id', v_tx_id,
        'receipt_number', v_receipt_number,
        'total_usd', v_total_usd,
        'remaining_stocks', v_remaining_stocks,
        'timestamp', NOW()
    );
END;
$$;

-- ==============================================================================
-- 10. FUNCIÓN RPC 2: create_online_order (E-Commerce Nitro Market Atómico)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.create_online_order(p_order_data JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_order_id TEXT;
    v_client_id TEXT;
    v_customer_phone TEXT;
    v_customer_name TEXT;
    v_customer_rif TEXT;
    v_payment_method TEXT;
    v_payment_ref TEXT;
    v_shipping_address TEXT;
    v_shipping_coords JSONB;
    v_amount_usd NUMERIC;
    v_total_ves NUMERIC;
    v_items JSONB;
    v_item RECORD;
    v_stock INT;
    v_req_qty INT;
    v_prod_id TEXT;
    v_remaining_stocks JSONB := '{}'::jsonb;
BEGIN
    v_order_id := COALESCE(p_order_data->>'id', 'ord_' || extract(epoch from now())::bigint);
    v_client_id := p_order_data->>'clientId';
    v_customer_phone := COALESCE(p_order_data->>'customerPhone', '');
    v_customer_name := COALESCE(p_order_data->>'customerName', 'Cliente Web');
    v_customer_rif := COALESCE(p_order_data->>'customerRif', '');
    v_payment_method := COALESCE(p_order_data->>'paymentMethod', 'pago_movil');
    v_payment_ref := COALESCE(p_order_data->>'paymentReference', '');
    v_shipping_address := COALESCE(p_order_data->'raw_data'->>'shippingAddress', p_order_data->>'shippingAddress', '');
    v_shipping_coords := COALESCE(p_order_data->'raw_data'->'shippingCoords', p_order_data->'shippingCoords');
    
    v_amount_usd := COALESCE((p_order_data->>'amountUSD')::NUMERIC, (p_order_data->'raw_data'->>'totalUSD')::NUMERIC, 0);
    v_total_ves := COALESCE((p_order_data->'raw_data'->>'totalVES')::NUMERIC, 0);
    v_items := COALESCE(p_order_data->'raw_data'->'items', p_order_data->'items');

    IF v_client_id IS NULL OR v_client_id = '' THEN
        RAISE EXCEPTION 'clientId es obligatorio para generar el pedido en Nitro Market';
    END IF;

    IF v_amount_usd < 0 OR v_total_ves < 0 THEN
        RAISE EXCEPTION 'Montos negativos no permitidos en create_online_order';
    END IF;

    -- A. VALIDACIÓN Y DESCUENTO DE STOCK CON BLOQUEO PESIMISTA ESTRICTO
    IF v_items IS NOT NULL AND jsonb_array_length(v_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_to_recordset(v_items) AS x(productId TEXT, id TEXT, quantity INT)
        LOOP
            v_prod_id := COALESCE(v_item.productId, v_item.id);
            v_req_qty := COALESCE(v_item.quantity, 1);
            IF v_req_qty <= 0 THEN
                RAISE EXCEPTION 'Cantidad solicitada inválida (%) para producto %', v_req_qty, v_prod_id;
            END IF;

            SELECT stock INTO v_stock
            FROM public.products
            WHERE id = v_prod_id AND "clientId" = v_client_id
            FOR UPDATE;

            IF FOUND THEN
                IF v_stock IS NOT NULL AND v_stock < v_req_qty THEN
                    RAISE EXCEPTION 'Stock insuficiente para el producto ID %: disponible %, solicitado %', v_prod_id, v_stock, v_req_qty;
                END IF;

                UPDATE public.products
                SET stock = GREATEST(0, stock - v_req_qty)
                WHERE id = v_prod_id AND "clientId" = v_client_id;

                UPDATE public.kfs_products
                SET stock = GREATEST(0, stock - v_req_qty)
                WHERE id = v_prod_id;

                v_remaining_stocks := v_remaining_stocks || jsonb_build_object(v_prod_id, GREATEST(0, v_stock - v_req_qty));
            ELSE
                SELECT stock INTO v_stock
                FROM public.kfs_products
                WHERE id = v_prod_id AND seller_id = v_client_id
                FOR UPDATE;

                IF FOUND AND v_stock IS NOT NULL AND v_stock < v_req_qty THEN
                    RAISE EXCEPTION 'Stock insuficiente para producto legacy ID %: disponible %, solicitado %', v_prod_id, v_stock, v_req_qty;
                ELSIF FOUND THEN
                    UPDATE public.kfs_products
                    SET stock = GREATEST(0, stock - v_req_qty)
                    WHERE id = v_prod_id;
                    v_remaining_stocks := v_remaining_stocks || jsonb_build_object(v_prod_id, GREATEST(0, v_stock - v_req_qty));
                END IF;
            END IF;
        END LOOP;
    END IF;

    -- B. INSERCIÓN ATÓMICA DE LA ORDEN OFICIAL
    INSERT INTO public.orders (
        id, "productId", "clientId", "amountUSD", "subtotalUSD", "ivaUSD", "igtfUSD",
        "paymentMethod", "paymentReference", "customerPhone", "customerName", "customerRif",
        status, timestamp, items, "shippingAddress", "shippingCoords", "totalVES", raw_data, created_at
    ) VALUES (
        v_order_id, COALESCE(p_order_data->>'productId', 'multi'), v_client_id, v_amount_usd, v_amount_usd, 0, 0,
        v_payment_method, v_payment_ref, v_customer_phone, v_customer_name, v_customer_rif,
        'pending', NOW(), v_items, v_shipping_address, v_shipping_coords, v_total_ves, p_order_data, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        "amountUSD" = EXCLUDED."amountUSD",
        status = 'pending',
        raw_data = EXCLUDED.raw_data;

    INSERT INTO public.kfs_orders (
        id, client_id, customer_phone, total_usd, status, created_at
    ) VALUES (
        v_order_id, v_client_id, v_customer_phone, v_amount_usd, 'pending', NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'amount_usd', v_amount_usd,
        'total_ves', v_total_ves,
        'remaining_stocks', v_remaining_stocks,
        'timestamp', NOW()
    );
END;
$$;

-- ==============================================================================
-- 11. FUNCIÓN RPC 3: apply_kpoints_demurrage (Desgaste 0.5% cada 5 días)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.apply_kpoints_demurrage()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_affected_count INT := 0;
BEGIN
    WITH target_customers AS (
        SELECT id, k_points_balance
        FROM public.customers
        WHERE k_points_balance > 0
          AND (last_demurrage_at IS NULL OR last_demurrage_at < NOW() - INTERVAL '5 days')
        FOR UPDATE
    ),
    updated_rows AS (
        UPDATE public.customers c
        SET 
            k_points_balance = GREATEST(0, ROUND(c.k_points_balance * 0.995, 2)),
            last_demurrage_at = NOW()
        FROM target_customers tc
        WHERE c.id = tc.id
        RETURNING c.id
    )
    SELECT COUNT(*) INTO v_affected_count FROM updated_rows;

    UPDATE public.kfs_customers
    SET 
        kpoints_balance = GREATEST(0, ROUND(kpoints_balance * 0.995, 2)),
        last_demurrage_at = NOW()
    WHERE kpoints_balance > 0
      AND (last_demurrage_at IS NULL OR last_demurrage_at < NOW() - INTERVAL '5 days');

    RETURN jsonb_build_object(
        'success', true,
        'affected_customers', v_affected_count,
        'executed_at', NOW()
    );
END;
$$;

-- ==============================================================================
-- 11B. FUNCIÓN RPC 4: complete_rider_delivery (Liquidación Atómica e Idempotente)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.complete_rider_delivery(
    p_tx_id TEXT,
    p_rider_id TEXT,
    p_fee_usd NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_new_balance NUMERIC;
    v_tx_status TEXT;
    v_order_status TEXT;
BEGIN
    IF p_rider_id IS NULL OR p_rider_id = '' THEN
        RAISE EXCEPTION 'p_rider_id es obligatorio para liquidar la entrega';
    END IF;

    IF p_tx_id IS NULL OR p_tx_id = '' THEN
        RAISE EXCEPTION 'p_tx_id es obligatorio para liquidar la entrega y evitar abonos duplicados';
    END IF;

    IF COALESCE(p_fee_usd, 0) < 0 OR COALESCE(p_fee_usd, 0) > 100 THEN
        RAISE EXCEPTION 'Tarifa de delivery fuera de rango seguro: %', p_fee_usd;
    END IF;

    -- Bloquear e inspeccionar estado previo para garantizar idempotencia estricta
    SELECT raw_data->>'shippingStatus' INTO v_tx_status
    FROM public.transactions
    WHERE id = p_tx_id
    FOR UPDATE;

    SELECT status INTO v_order_status
    FROM public.orders
    WHERE id = p_tx_id
    FOR UPDATE;

    IF v_tx_status IS NULL AND v_order_status IS NULL THEN
        RAISE EXCEPTION 'Transacción u orden % no encontrada', p_tx_id;
    END IF;

    IF v_tx_status = 'delivered' OR v_order_status = 'delivered' THEN
        SELECT "walletBalanceUSD" INTO v_new_balance FROM public.riders WHERE id = p_rider_id;
        RETURN jsonb_build_object(
            'success', true,
            'already_delivered', true,
            'tx_id', p_tx_id,
            'rider_id', p_rider_id,
            'fee_added_usd', 0,
            'new_wallet_balance', COALESCE(v_new_balance, 0),
            'completed_at', NOW()
        );
    END IF;

    -- 1. Incremento atómico de walletBalanceUSD en PostgreSQL sin condición de carrera
    UPDATE public.riders
    SET "walletBalanceUSD" = ROUND(COALESCE("walletBalanceUSD", 0) + COALESCE(p_fee_usd, 0), 2)
    WHERE id = p_rider_id
    RETURNING "walletBalanceUSD" INTO v_new_balance;

    UPDATE public.kfs_riders
    SET earnings = ROUND(COALESCE(earnings, 0) + COALESCE(p_fee_usd, 0), 2)
    WHERE id = p_rider_id;

    -- 2. Actualizar estado de la transacción/orden a entregada
    UPDATE public.transactions
    SET 
        status = 'COMPLETED',
        raw_data = COALESCE(raw_data, '{}'::jsonb) || jsonb_build_object(
            'shippingStatus', 'delivered',
            'deliveredAt', NOW(),
            'deliveryFeeUSD', COALESCE(p_fee_usd, 0)
        )
    WHERE id = p_tx_id;

    UPDATE public.orders
    SET status = 'delivered'
    WHERE id = p_tx_id;

    RETURN jsonb_build_object(
        'success', true,
        'already_delivered', false,
        'tx_id', p_tx_id,
        'rider_id', p_rider_id,
        'fee_added_usd', COALESCE(p_fee_usd, 0),
        'new_wallet_balance', COALESCE(v_new_balance, 0),
        'completed_at', NOW()
    );
END;
$$;

-- ==============================================================================
-- 12. PERMISOS, POLÍTICAS RLS Y BLINDAJE DE TABLA MONOLÍTICA
-- ==============================================================================
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
GRANT SELECT ON TABLE public.clients, public.kfs_clients, public.products, public.kfs_products TO anon;

REVOKE EXECUTE ON FUNCTION public.complete_rider_delivery(TEXT, TEXT, NUMERIC) FROM anon;
REVOKE EXECUTE ON FUNCTION public.apply_kpoints_demurrage() FROM anon;
GRANT EXECUTE ON FUNCTION public.process_pos_sale(JSONB) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_online_order(JSONB) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.apply_kpoints_demurrage() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.complete_rider_delivery(TEXT, TEXT, NUMERIC) TO authenticated, service_role;

-- Bloquear acceso anónimo directo a kfs_store_states
ALTER TABLE IF EXISTS public.kfs_store_states ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.kfs_store_states FROM anon;

DROP POLICY IF EXISTS "kfs_store_states_read" ON public.kfs_store_states;
DROP POLICY IF EXISTS "kfs_store_states_auth_read" ON public.kfs_store_states;
CREATE POLICY "kfs_store_states_auth_read" ON public.kfs_store_states
    FOR SELECT TO authenticated, service_role
    USING (true);

DROP POLICY IF EXISTS "kfs_store_states_auth_write" ON public.kfs_store_states;
CREATE POLICY "kfs_store_states_auth_write" ON public.kfs_store_states
    FOR ALL TO authenticated, service_role
    USING (true);

-- Impedir borrado o edición arbitraria de catálogo desde cliente anónimo
REVOKE DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE UPDATE, DELETE ON TABLE public.products FROM anon;
REVOKE UPDATE, DELETE ON TABLE public.kfs_products FROM anon;

-- ==============================================================================
-- 13. PUBLICACIÓN WEBSOCKETS REALTIME (Pedidos, Inventario, Ventas y GPS Riders)
-- ==============================================================================
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.riders;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
