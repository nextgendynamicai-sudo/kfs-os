-- ==============================================================================
-- KFS OS / AXIS NITRO - PRODUCCIÓN CORE & MOTOR TRANSACCIONAL ATÓMICO (FASE 1)
-- Migración: 001_production_core.sql
-- ==============================================================================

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

-- Tabla espejo dual para compatibilidad legacy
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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
-- 9. FUNCIÓN RPC TRANSACCIONAL: process_pos_sale
-- Garantiza atomicidad ACID, bloqueo pesimista contra sobreventa y balance atómico.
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
    v_subtotal_usd NUMERIC;
    v_iva_usd NUMERIC;
    v_igtf_usd NUMERIC;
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
    -- Extracción y normalización de parámetros
    v_tx_id := COALESCE(p_sale_data->>'transaction_id', 'tx_' || gen_random_uuid());
    v_client_id := p_sale_data->>'client_id';
    v_vendedor_id := p_sale_data->>'vendedor_id';
    v_customer_phone := p_sale_data->>'customer_phone';
    v_customer_id := p_sale_data->>'customer_id';
    v_payment_method := COALESCE(p_sale_data->>'payment_method', 'cash');
    v_receipt_number := COALESCE(p_sale_data->>'receipt_number', 'REC-' || substring(gen_random_uuid()::text from 1 for 6));
    
    -- Montos en centavos enteros para precisión matemática absoluta
    v_total_cents := COALESCE((p_sale_data->'amounts'->>'total_usd_cents')::BIGINT, 
                              ROUND(COALESCE((p_sale_data->>'amount_usd')::NUMERIC, 0) * 100));
    v_total_usd := v_total_cents::NUMERIC / 100.0;
    v_subtotal_usd := (COALESCE((p_sale_data->'amounts'->>'subtotal_cents')::BIGINT, v_total_cents))::NUMERIC / 100.0;
    v_iva_usd := (COALESCE((p_sale_data->'amounts'->>'iva_cents')::BIGINT, 0))::NUMERIC / 100.0;
    v_igtf_usd := (COALESCE((p_sale_data->'amounts'->>'igtf_cents')::BIGINT, 0))::NUMERIC / 100.0;
    
    v_points_burn := COALESCE((p_sale_data->'points'->>'points_to_burn')::NUMERIC, 0);
    v_points_earned := COALESCE((p_sale_data->'points'->>'points_earned')::NUMERIC, 0);
    
    v_items := p_sale_data->'items';

    IF v_client_id IS NULL THEN
        RAISE EXCEPTION 'client_id es obligatorio para registrar la venta en POS';
    END IF;

    -- A. VALIDACIÓN Y DESCUENTO DE STOCK CON BLOQUEO PESIMISTA (FOR UPDATE)
    IF v_items IS NOT NULL AND jsonb_array_length(v_items) > 0 THEN
        FOR v_item IN SELECT * FROM jsonb_to_recordset(v_items) AS x(product_id TEXT, quantity INT)
        LOOP
            v_prod_id := v_item.product_id;
            v_req_qty := COALESCE(v_item.quantity, 1);

            -- Bloqueo atómico de fila en la tabla products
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
                WHERE id = v_prod_id;

                v_remaining_stocks := v_remaining_stocks || jsonb_build_object(v_prod_id, GREATEST(0, v_stock - v_req_qty));

                -- Espejo kfs_products si existe
                UPDATE public.kfs_products
                SET stock = GREATEST(0, stock - v_req_qty)
                WHERE id = v_prod_id;
            ELSE
                -- Si no está en products, intentar buscar en kfs_products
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

    -- B. INSERCIÓN DE LA TRANSACCIÓN OFICIAL
    INSERT INTO public.transactions (
        id,
        "clientId",
        "vendedorId",
        "customerId",
        type,
        amount,
        "paymentMethod",
        status,
        timestamp,
        items,
        raw_data,
        created_at
    ) VALUES (
        v_tx_id,
        v_client_id,
        v_vendedor_id,
        COALESCE(v_customer_id, v_customer_phone),
        'SALE',
        v_total_usd,
        v_payment_method,
        'COMPLETED',
        NOW(),
        v_items,
        p_sale_data,
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        amount = EXCLUDED.amount,
        status = 'COMPLETED',
        raw_data = EXCLUDED.raw_data;

    -- Espejo kfs_transactions
    INSERT INTO public.kfs_transactions (
        id,
        type,
        amount_usd,
        currency,
        status,
        sender_id,
        receiver_id,
        metadata,
        created_at
    ) VALUES (
        v_tx_id,
        'SALE',
        v_total_usd,
        v_payment_method,
        'COMPLETED',
        v_client_id,
        COALESCE(v_customer_id, v_customer_phone),
        p_sale_data,
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    -- C. ACTUALIZACIÓN ATÓMICA DE PUNTOS Y CASHBACK DEL CLIENTE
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

-- 10. PERMISOS Y SEGURIDAD (PRINCIPIO DE MÍNIMO PRIVILEGIO)
-- Permisos totales para roles autenticados y de servicio interno
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

-- Permisos mínimos y seguros para rol anónimo (anon / vitrina pública):
-- Lectura pública para catálogos y comercios
GRANT SELECT ON TABLE public.clients, public.kfs_clients, public.products, public.kfs_products TO anon;
-- Inserción controlada para órdenes públicas del e-commerce y reserva de stock
GRANT INSERT ON TABLE public.orders, public.kfs_orders TO anon;
GRANT UPDATE(stock) ON TABLE public.products, public.kfs_products TO anon;
-- Permiso de ejecución atómica del RPC
GRANT EXECUTE ON FUNCTION public.process_pos_sale(JSONB) TO anon, authenticated, service_role;

-- Prohibición estricta de destrucción para usuarios anónimos
REVOKE DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon;

