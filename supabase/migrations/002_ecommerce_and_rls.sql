-- ==============================================================================
-- KFS OS / AXIS NITRO - FASE 4: E-COMMERCE ATÓMICO, DEMURRAGE Y BLINDAJE RLS
-- Migración: 002_ecommerce_and_rls.sql
-- ==============================================================================

-- 1. ACTUALIZACIÓN DE ESQUEMA PARA PEDIDOS ONLINE Y TELEMETRÍA
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS items JSONB;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "shippingAddress" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "shippingCoords" JSONB;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "totalVES" NUMERIC DEFAULT 0;

-- Asegurar columna de desgaste temporal en customers
ALTER TABLE IF EXISTS public.customers ADD COLUMN IF NOT EXISTS last_demurrage_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE IF EXISTS public.kfs_customers ADD COLUMN IF NOT EXISTS last_demurrage_at TIMESTAMP WITH TIME ZONE;

-- 2. FUNCIÓN RPC TRANSACCIONAL ATÓMICA: create_online_order
-- Evita condiciones de carrera en el e-commerce (Nitro Market),
-- ejecuta bloqueo pesimista (FOR UPDATE) sobre stock y reserva atómicamente.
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
    -- Extracción y normalización de parámetros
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

    -- Extraer items del pedido
    v_items := COALESCE(p_order_data->'raw_data'->'items', p_order_data->'items');

    IF v_client_id IS NULL OR v_client_id = '' THEN
        RAISE EXCEPTION 'clientId es obligatorio para generar el pedido en Nitro Market';
    END IF;

    IF v_amount_usd < 0 OR v_total_ves < 0 THEN
        RAISE EXCEPTION 'Montos negativos no permitidos en create_online_order';
    END IF;

    -- A. VALIDACIÓN Y DESCUENTO DE STOCK CON BLOQUEO PESIMISTA
    IF v_items IS NOT NULL AND jsonb_array_length(v_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_to_recordset(v_items) AS x(productId TEXT, id TEXT, quantity INT)
        LOOP
            v_prod_id := COALESCE(v_item.productId, v_item.id);
            v_req_qty := COALESCE(v_item.quantity, 1);
            IF v_req_qty <= 0 THEN
                RAISE EXCEPTION 'Cantidad solicitada inválida (%) para producto %', v_req_qty, v_prod_id;
            END IF;

            -- Bloqueo atómico de fila en tabla products filtrando estrictamente por clientId
            SELECT stock INTO v_stock
            FROM public.products
            WHERE id = v_prod_id AND "clientId" = v_client_id
            FOR UPDATE;

            IF FOUND THEN
                IF v_stock IS NOT NULL AND v_stock < v_req_qty THEN
                    RAISE EXCEPTION 'Stock insuficiente para el producto ID %: disponible %, solicitado %', v_prod_id, v_stock, v_req_qty;
                END IF;

                -- Descontar inventario real
                UPDATE public.products
                SET stock = GREATEST(0, stock - v_req_qty)
                WHERE id = v_prod_id AND "clientId" = v_client_id;

                -- Espejo en kfs_products si existe
                UPDATE public.kfs_products
                SET stock = GREATEST(0, stock - v_req_qty)
                WHERE id = v_prod_id;

                v_remaining_stocks := v_remaining_stocks || jsonb_build_object(v_prod_id, GREATEST(0, v_stock - v_req_qty));
            ELSE
                -- Búsqueda en catálogo espejo kfs_products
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
        id,
        "productId",
        "clientId",
        "amountUSD",
        "subtotalUSD",
        "ivaUSD",
        "igtfUSD",
        "paymentMethod",
        "paymentReference",
        "customerPhone",
        "customerName",
        "customerRif",
        status,
        timestamp,
        items,
        "shippingAddress",
        "shippingCoords",
        "totalVES",
        raw_data,
        created_at
    ) VALUES (
        v_order_id,
        COALESCE(p_order_data->>'productId', 'multi'),
        v_client_id,
        v_amount_usd,
        v_amount_usd,
        0,
        0,
        v_payment_method,
        v_payment_ref,
        v_customer_phone,
        v_customer_name,
        v_customer_rif,
        'pending',
        NOW(),
        v_items,
        v_shipping_address,
        v_shipping_coords,
        v_total_ves,
        p_order_data,
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        "amountUSD" = EXCLUDED."amountUSD",
        status = 'pending',
        raw_data = EXCLUDED.raw_data;

    -- Espejo kfs_orders si existe
    INSERT INTO public.kfs_orders (
        id,
        client_id,
        customer_phone,
        total_usd,
        status,
        created_at
    ) VALUES (
        v_order_id,
        v_client_id,
        v_customer_phone,
        v_amount_usd,
        'pending',
        NOW()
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

-- Permisos para create_online_order
GRANT EXECUTE ON FUNCTION public.create_online_order(JSONB) TO anon, authenticated, service_role;

-- 3. FUNCIÓN RPC: apply_kpoints_demurrage
-- Aplica el desgaste programado (0.5% cada 5 días) a clientes inactivos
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

    -- Espejo en kfs_customers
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

GRANT EXECUTE ON FUNCTION public.apply_kpoints_demurrage() TO authenticated, service_role;

-- 3B. FUNCIÓN RPC: complete_rider_delivery (Liquidación Atómica e Idempotente)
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

    UPDATE public.riders
    SET "walletBalanceUSD" = ROUND(COALESCE("walletBalanceUSD", 0) + COALESCE(p_fee_usd, 0), 2)
    WHERE id = p_rider_id
    RETURNING "walletBalanceUSD" INTO v_new_balance;

    UPDATE public.kfs_riders
    SET earnings = ROUND(COALESCE(earnings, 0) + COALESCE(p_fee_usd, 0), 2)
    WHERE id = p_rider_id;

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

REVOKE EXECUTE ON FUNCTION public.complete_rider_delivery(TEXT, TEXT, NUMERIC) FROM anon;
REVOKE EXECUTE ON FUNCTION public.apply_kpoints_demurrage() FROM anon;
GRANT EXECUTE ON FUNCTION public.complete_rider_delivery(TEXT, TEXT, NUMERIC) TO authenticated, service_role;

-- 4. POLÍTICAS RLS Y BLINDAJE DE SEGURIDAD CONTRA ACCESO ANÓNIMO A kfs_store_states
ALTER TABLE IF EXISTS public.kfs_store_states ENABLE ROW LEVEL SECURITY;

-- Revocar absolutamente todo permiso de anon sobre la tabla monolítica kfs_store_states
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

-- Revocar DELETE y UPDATE arbitrarios sobre products para el rol anónimo
REVOKE UPDATE, DELETE ON TABLE public.products FROM anon;
REVOKE UPDATE, DELETE ON TABLE public.kfs_products FROM anon;

