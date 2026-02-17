-- ============================================
-- SCHEMA IMPROVEMENTS V2
-- Reemplazar Json por entidades tipadas
-- ============================================

-- ============================================
-- 1. FEATURE SYSTEM (Reemplaza Tenant.features Json)
-- ============================================

-- Tabla de features disponibles en el sistema
CREATE TABLE features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL, -- 'core', 'restaurant', 'inventory', 'sales', 'reports'
    is_premium BOOLEAN DEFAULT false,
    dependencies TEXT[] DEFAULT '{}', -- features que requiere
    config_schema JSONB, -- Schema de configuración permitida
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Relación Tenant-Feature (reemplaza Tenant.features Json)
CREATE TABLE tenant_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    feature_id UUID NOT NULL REFERENCES features(id) ON DELETE CASCADE,
    enabled BOOLEAN DEFAULT true,
    config JSONB DEFAULT '{}', -- Solo config específica validada
    enabled_at TIMESTAMP DEFAULT NOW(),
    enabled_by UUID, -- user que activó
    
    UNIQUE(tenant_id, feature_id)
);

CREATE INDEX idx_tenant_features_tenant ON tenant_features(tenant_id);
CREATE INDEX idx_tenant_features_enabled ON tenant_features(tenant_id, enabled) WHERE enabled = true;

-- Insertar features base del sistema
INSERT INTO features (key, name, description, category, is_premium, sort_order) VALUES
-- Core
('inventory', 'Inventario', 'Control de stock y productos', 'core', false, 1),
('sales', 'Ventas', 'Punto de venta', 'core', false, 2),
('customers', 'Clientes', 'Gestión de clientes', 'core', false, 3),
('reports', 'Reportes', 'Reportes básicos', 'core', false, 4),
('tickets', 'Tickets', 'Generación de tickets', 'core', false, 5),

-- Restaurant
('tables', 'Mesas', 'Gestión de mesas', 'restaurant', false, 10),
('orders', 'Órdenes', 'Sistema de órdenes', 'restaurant', false, 11),
('kitchen', 'Cocina', 'Pantalla de cocina', 'restaurant', false, 12),
('reservations', 'Reservaciones', 'Sistema de reservas', 'restaurant', true, 13),
('split_bills', 'División de cuentas', 'Dividir cuentas', 'restaurant', false, 14),
('tips', 'Propinas', 'Gestión de propinas', 'restaurant', false, 15),
('delivery', 'Delivery', 'Pedidos a domicilio', 'restaurant', true, 16),

-- Inventory specialized
('barcode', 'Códigos de barras', 'Escaneo de códigos', 'inventory', false, 20),
('expiry_dates', 'Fechas de caducidad', 'Control de caducidad', 'inventory', false, 21),
('lot_tracking', 'Control de lotes', 'Trazabilidad por lote', 'inventory', true, 22),
('serial_tracking', 'Números de serie', 'Control por serial', 'inventory', true, 23),
('multi_location', 'Multi-almacén', 'Múltiples ubicaciones', 'inventory', true, 24),
('stock_alerts', 'Alertas de stock', 'Notificaciones de stock bajo', 'inventory', false, 25),

-- Sales specialized
('discounts', 'Descuentos', 'Sistema de descuentos', 'sales', false, 30),
('promotions', 'Promociones', 'Promociones y ofertas', 'sales', true, 31),
('credit_sales', 'Ventas a crédito', 'Fiado y crédito', 'sales', false, 32),
('mixed_payments', 'Pagos mixtos', 'Múltiples métodos de pago', 'sales', false, 33),
('refunds', 'Devoluciones', 'Sistema de devoluciones', 'sales', false, 34),

-- Reports
('advanced_reports', 'Reportes avanzados', 'Análisis detallado', 'reports', true, 40),
('export_data', 'Exportar datos', 'Exportar a Excel/PDF', 'reports', false, 41),

-- Business specific
('sizes_colors', 'Tallas y colores', 'Para ropa/calzado', 'business', false, 50),
('warranties', 'Garantías', 'Control de garantías', 'business', false, 51),
('appointments', 'Citas', 'Agenda de citas', 'business', true, 52),
('services', 'Servicios', 'Venta de servicios', 'business', false, 53);

-- ============================================
-- 2. TENANT SETTINGS (Reemplaza Tenant.settings Json)
-- ============================================

CREATE TABLE tenant_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID UNIQUE NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- General
    timezone VARCHAR(50) DEFAULT 'America/Mexico_City',
    currency VARCHAR(3) DEFAULT 'MXN',
    language VARCHAR(5) DEFAULT 'es',
    date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY',
    
    -- Tax
    tax_rate DECIMAL(5,2) DEFAULT 16.00,
    tax_name VARCHAR(20) DEFAULT 'IVA',
    tax_included BOOLEAN DEFAULT true,
    
    -- Ticket
    ticket_header TEXT,
    ticket_footer TEXT,
    ticket_prefix VARCHAR(10) DEFAULT 'T',
    show_logo_on_ticket BOOLEAN DEFAULT true,
    
    -- POS
    allow_negative_stock BOOLEAN DEFAULT false,
    require_customer BOOLEAN DEFAULT false,
    default_discount DECIMAL(5,2) DEFAULT 0,
    round_prices BOOLEAN DEFAULT true,
    
    -- Restaurant specific (solo si tiene feature)
    default_tip_percentage DECIMAL(5,2) DEFAULT 10.00,
    tip_percentages DECIMAL(5,2)[] DEFAULT '{10, 15, 20}',
    auto_send_to_kitchen BOOLEAN DEFAULT false,
    kitchen_print_auto BOOLEAN DEFAULT true,
    
    -- Notifications
    low_stock_alert_enabled BOOLEAN DEFAULT true,
    low_stock_threshold INT DEFAULT 5,
    
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 3. PRODUCT DATA POR GIRO DE NEGOCIO
-- ============================================

-- Datos específicos para ROPA/CALZADO
CREATE TABLE clothing_product_data (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    sizes TEXT[] DEFAULT '{}', -- ['S', 'M', 'L', 'XL']
    colors TEXT[] DEFAULT '{}', -- ['rojo', 'azul', 'negro']
    material VARCHAR(100),
    brand VARCHAR(100),
    season VARCHAR(50), -- 'primavera', 'verano', 'otoño', 'invierno'
    gender VARCHAR(20), -- 'hombre', 'mujer', 'unisex', 'niño', 'niña'
    size_chart_url TEXT
);

CREATE INDEX idx_clothing_sizes ON clothing_product_data USING GIN(sizes);
CREATE INDEX idx_clothing_colors ON clothing_product_data USING GIN(colors);

-- Datos específicos para ELECTRÓNICA
CREATE TABLE electronics_product_data (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    brand VARCHAR(100),
    model VARCHAR(100),
    serial_tracking BOOLEAN DEFAULT false,
    imei_required BOOLEAN DEFAULT false,
    warranty_months INT DEFAULT 12,
    voltage VARCHAR(20),
    power_consumption VARCHAR(50),
    dimensions VARCHAR(100)
);

-- Datos específicos para FARMACIA
CREATE TABLE pharmacy_product_data (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    active_ingredient TEXT,
    dosage VARCHAR(100),
    presentation VARCHAR(100), -- 'tabletas', 'jarabe', 'inyectable'
    lab_name VARCHAR(100),
    requires_prescription BOOLEAN DEFAULT false,
    controlled_substance BOOLEAN DEFAULT false,
    storage_conditions TEXT
);

-- Datos específicos para ABARROTES
CREATE TABLE grocery_product_data (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    expiry_tracking BOOLEAN DEFAULT true,
    shelf_life_days INT,
    storage_type VARCHAR(50), -- 'ambiente', 'refrigerado', 'congelado'
    unit_type VARCHAR(20) DEFAULT 'pieza', -- 'pieza', 'kg', 'litro', 'gramo'
    bulk_unit VARCHAR(20), -- unidad al mayoreo
    bulk_quantity INT, -- cantidad por bulk
    bulk_price DECIMAL(10,2)
);

-- Datos específicos para FERRETERÍA
CREATE TABLE hardware_product_data (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    material VARCHAR(100),
    dimensions VARCHAR(100),
    weight DECIMAL(10,3),
    weight_unit VARCHAR(10) DEFAULT 'kg',
    allows_cuts BOOLEAN DEFAULT false,
    cut_price_per_unit DECIMAL(10,2),
    min_purchase_quantity DECIMAL(10,3) DEFAULT 1
);

-- Datos específicos para RESTAURANTE (items del menú)
CREATE TABLE restaurant_product_data (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    preparation_time INT DEFAULT 15, -- minutos
    preparation_zone VARCHAR(50), -- 'kitchen', 'grill', 'bar', 'desserts'
    calories INT,
    allergens TEXT[],
    is_vegetarian BOOLEAN DEFAULT false,
    is_vegan BOOLEAN DEFAULT false,
    is_gluten_free BOOLEAN DEFAULT false,
    spicy_level INT DEFAULT 0, -- 0-5
    available_from TIME,
    available_until TIME,
    max_daily_quantity INT
);

CREATE INDEX idx_restaurant_zone ON restaurant_product_data(preparation_zone);

-- Datos específicos para BELLEZA/SPA
CREATE TABLE beauty_product_data (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    is_service BOOLEAN DEFAULT false,
    duration_minutes INT, -- para servicios
    requires_appointment BOOLEAN DEFAULT false,
    ingredients TEXT,
    skin_type VARCHAR(50),
    brand VARCHAR(100)
);

-- ============================================
-- 4. SALE PAYMENTS (Reemplaza pagos mixtos en Json)
-- ============================================

CREATE TABLE sale_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    method payment_method NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    reference VARCHAR(100), -- número de transacción, auth code
    card_last_four VARCHAR(4),
    card_brand VARCHAR(20), -- 'visa', 'mastercard', etc.
    notes TEXT,
    processed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_sale_payments_sale ON sale_payments(sale_id);
CREATE INDEX idx_sale_payments_method ON sale_payments(method);

-- ============================================
-- 5. CATEGORY CLOSURE TABLE (Jerarquía eficiente)
-- ============================================

CREATE TABLE category_closure (
    ancestor_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    descendant_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    depth INT NOT NULL DEFAULT 0,
    
    PRIMARY KEY (ancestor_id, descendant_id)
);

CREATE INDEX idx_category_closure_ancestor ON category_closure(ancestor_id);
CREATE INDEX idx_category_closure_descendant ON category_closure(descendant_id);
CREATE INDEX idx_category_closure_depth ON category_closure(depth);

-- ============================================
-- 6. DAILY SALES REPORT (Agregación para reportes)
-- ============================================

CREATE TABLE daily_sales_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    report_date DATE NOT NULL,
    
    -- Totales
    total_sales DECIMAL(12,2) DEFAULT 0,
    total_tax DECIMAL(12,2) DEFAULT 0,
    total_discount DECIMAL(12,2) DEFAULT 0,
    total_tips DECIMAL(12,2) DEFAULT 0,
    net_sales DECIMAL(12,2) DEFAULT 0,
    
    -- Contadores
    transaction_count INT DEFAULT 0,
    items_sold INT DEFAULT 0,
    average_ticket DECIMAL(10,2) DEFAULT 0,
    
    -- Por método de pago
    cash_total DECIMAL(12,2) DEFAULT 0,
    card_total DECIMAL(12,2) DEFAULT 0,
    transfer_total DECIMAL(12,2) DEFAULT 0,
    credit_total DECIMAL(12,2) DEFAULT 0,
    other_total DECIMAL(12,2) DEFAULT 0,
    
    -- Por hora (array de 24 elementos)
    hourly_sales DECIMAL(10,2)[] DEFAULT ARRAY_FILL(0::DECIMAL, ARRAY[24]),
    hourly_transactions INT[] DEFAULT ARRAY_FILL(0, ARRAY[24]),
    
    -- Productos
    top_products JSONB DEFAULT '[]', -- [{productId, name, qty, total}]
    top_categories JSONB DEFAULT '[]', -- [{categoryId, name, total}]
    
    -- Metadata
    calculated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(tenant_id, report_date)
);

CREATE INDEX idx_daily_reports_tenant_date ON daily_sales_reports(tenant_id, report_date DESC);

-- ============================================
-- 7. AUDIT TABLES SEPARADAS
-- ============================================

-- Auditoría de Master Users
CREATE TABLE master_login_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    master_user_id UUID REFERENCES master_users(id) ON DELETE SET NULL,
    action audit_action NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    success BOOLEAN DEFAULT false,
    error_message TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_master_audit_user ON master_login_audit(master_user_id, created_at DESC);

-- Auditoría de Tenant Users
CREATE TABLE tenant_login_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    tenant_user_id UUID REFERENCES tenant_users(id) ON DELETE SET NULL,
    action audit_action NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    success BOOLEAN DEFAULT false,
    error_message TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tenant_audit_tenant ON tenant_login_audit(tenant_id, created_at DESC);
CREATE INDEX idx_tenant_audit_user ON tenant_login_audit(tenant_user_id, created_at DESC);

-- ============================================
-- 8. INVOICE TABLE (Preparación para CFDI)
-- ============================================

CREATE TYPE invoice_status AS ENUM ('draft', 'pending', 'stamped', 'cancelled', 'error');
CREATE TYPE cfdi_use AS ENUM ('G01', 'G02', 'G03', 'I01', 'I02', 'I03', 'I04', 'I05', 'I06', 'I07', 'I08', 'D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'P01', 'S01');
CREATE TYPE payment_form AS ENUM ('01', '02', '03', '04', '05', '06', '08', '12', '13', '14', '15', '17', '23', '24', '25', '26', '27', '28', '29', '30', '31', '99');

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    sale_id UUID REFERENCES sales(id) ON DELETE SET NULL,
    
    -- Datos del receptor
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    receptor_rfc VARCHAR(13) NOT NULL,
    receptor_name VARCHAR(300) NOT NULL,
    receptor_tax_regime VARCHAR(3),
    receptor_zip_code VARCHAR(5),
    cfdi_use cfdi_use DEFAULT 'G03',
    
    -- Datos de la factura
    series VARCHAR(10),
    folio VARCHAR(20),
    uuid_fiscal VARCHAR(36), -- UUID del SAT
    
    -- Montos
    subtotal DECIMAL(12,2) NOT NULL,
    discount DECIMAL(12,2) DEFAULT 0,
    tax_transferred DECIMAL(12,2) DEFAULT 0,
    tax_withheld DECIMAL(12,2) DEFAULT 0,
    total DECIMAL(12,2) NOT NULL,
    
    -- Pago
    payment_form payment_form DEFAULT '01',
    payment_method VARCHAR(3) DEFAULT 'PUE', -- PUE o PPD
    currency VARCHAR(3) DEFAULT 'MXN',
    exchange_rate DECIMAL(10,6) DEFAULT 1,
    
    -- XML y PDF
    xml_content TEXT,
    xml_url TEXT,
    pdf_url TEXT,
    qr_code TEXT,
    
    -- Estado
    status invoice_status DEFAULT 'draft',
    stamped_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    
    -- PAC info
    pac_provider VARCHAR(50),
    pac_response JSONB,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX idx_invoices_sale ON invoices(sale_id);
CREATE INDEX idx_invoices_uuid ON invoices(uuid_fiscal);
CREATE INDEX idx_invoices_status ON invoices(tenant_id, status);
CREATE INDEX idx_invoices_date ON invoices(tenant_id, created_at DESC);

-- Tabla para items de factura (puede diferir de sale_items por agrupación)
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    
    product_key VARCHAR(8) NOT NULL, -- Clave SAT del producto
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    description VARCHAR(1000) NOT NULL,
    unit_key VARCHAR(3) NOT NULL, -- Clave SAT de unidad
    unit_name VARCHAR(50),
    quantity DECIMAL(10,3) NOT NULL,
    unit_price DECIMAL(12,6) NOT NULL,
    discount DECIMAL(12,2) DEFAULT 0,
    subtotal DECIMAL(12,2) NOT NULL,
    
    -- Impuestos del item
    tax_base DECIMAL(12,2),
    tax_type VARCHAR(3), -- '002' = IVA
    tax_rate DECIMAL(6,4), -- 0.16
    tax_amount DECIMAL(12,2),
    
    sort_order INT DEFAULT 0
);

CREATE INDEX idx_invoice_items_invoice ON invoice_items(invoice_id);

-- ============================================
-- 9. CUSTOMER TAGS (Reemplaza Customer.tags Json)
-- ============================================

CREATE TABLE customer_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7) DEFAULT '#6B7280',
    description TEXT,
    
    UNIQUE(tenant_id, name)
);

CREATE TABLE customer_tag_assignments (
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES customer_tags(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT NOW(),
    
    PRIMARY KEY (customer_id, tag_id)
);

CREATE INDEX idx_customer_tags_tenant ON customer_tags(tenant_id);
CREATE INDEX idx_customer_tag_assignments_customer ON customer_tag_assignments(customer_id);
CREATE INDEX idx_customer_tag_assignments_tag ON customer_tag_assignments(tag_id);

-- ============================================
-- 10. PRODUCT INVENTORY POR TALLA/COLOR
-- ============================================

-- Para productos con variantes (talla/color)
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku VARCHAR(100) NOT NULL,
    barcode VARCHAR(100),
    size VARCHAR(20),
    color VARCHAR(50),
    material VARCHAR(50),
    price_adjustment DECIMAL(10,2) DEFAULT 0, -- +/- al precio base
    stock INT DEFAULT 0,
    min_stock INT DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    
    UNIQUE(product_id, sku)
);

CREATE INDEX idx_product_variants_product ON product_variants(product_id);
CREATE INDEX idx_product_variants_barcode ON product_variants(barcode);
CREATE INDEX idx_product_variants_size ON product_variants(product_id, size);
CREATE INDEX idx_product_variants_color ON product_variants(product_id, color);

-- ============================================
-- FUNCIONES Y TRIGGERS
-- ============================================

-- Función para actualizar closure table al insertar categoría
CREATE OR REPLACE FUNCTION update_category_closure()
RETURNS TRIGGER AS $$
BEGIN
    -- Insertar self-reference
    INSERT INTO category_closure (ancestor_id, descendant_id, depth)
    VALUES (NEW.id, NEW.id, 0);
    
    -- Si tiene padre, copiar ancestros del padre
    IF NEW.parent_id IS NOT NULL THEN
        INSERT INTO category_closure (ancestor_id, descendant_id, depth)
        SELECT cc.ancestor_id, NEW.id, cc.depth + 1
        FROM category_closure cc
        WHERE cc.descendant_id = NEW.parent_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_category_closure_insert
AFTER INSERT ON categories
FOR EACH ROW EXECUTE FUNCTION update_category_closure();

-- Función para actualizar daily_sales_report
CREATE OR REPLACE FUNCTION update_daily_sales_report()
RETURNS TRIGGER AS $$
DECLARE
    v_date DATE;
    v_hour INT;
BEGIN
    v_date := DATE(NEW.created_at);
    v_hour := EXTRACT(HOUR FROM NEW.created_at);
    
    INSERT INTO daily_sales_reports (tenant_id, report_date)
    VALUES (NEW.tenant_id, v_date)
    ON CONFLICT (tenant_id, report_date) DO NOTHING;
    
    UPDATE daily_sales_reports
    SET 
        total_sales = total_sales + NEW.total,
        total_tax = total_tax + NEW.tax,
        total_discount = total_discount + NEW.discount,
        total_tips = total_tips + NEW.tip,
        net_sales = net_sales + (NEW.total - NEW.tax),
        transaction_count = transaction_count + 1,
        average_ticket = (total_sales + NEW.total) / (transaction_count + 1),
        cash_total = cash_total + CASE WHEN NEW.payment_method = 'cash' THEN NEW.total ELSE 0 END,
        card_total = card_total + CASE WHEN NEW.payment_method = 'card' THEN NEW.total ELSE 0 END,
        transfer_total = transfer_total + CASE WHEN NEW.payment_method = 'transfer' THEN NEW.total ELSE 0 END,
        credit_total = credit_total + CASE WHEN NEW.payment_method = 'credit' THEN NEW.total ELSE 0 END,
        hourly_sales[v_hour + 1] = hourly_sales[v_hour + 1] + NEW.total,
        hourly_transactions[v_hour + 1] = hourly_transactions[v_hour + 1] + 1,
        calculated_at = NOW()
    WHERE tenant_id = NEW.tenant_id AND report_date = v_date;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_daily_report
AFTER INSERT ON sales
FOR EACH ROW 
WHEN (NEW.status = 'completed')
EXECUTE FUNCTION update_daily_sales_report();

-- ============================================
-- MIGRACIÓN DE DATOS EXISTENTES
-- ============================================

-- Esta sección debe ejecutarse manualmente después de verificar los datos

-- 1. Migrar features de Tenant.features (Json) a tenant_features
-- NOTA: Ejecutar después de insertar features base
/*
INSERT INTO tenant_features (tenant_id, feature_id, enabled)
SELECT 
    t.id as tenant_id,
    f.id as feature_id,
    COALESCE((t.features->>f.key)::boolean, false) as enabled
FROM tenants t
CROSS JOIN features f
WHERE t.features IS NOT NULL AND t.features != '{}';
*/

-- 2. Crear tenant_settings para tenants existentes
/*
INSERT INTO tenant_settings (tenant_id)
SELECT id FROM tenants
ON CONFLICT (tenant_id) DO NOTHING;
*/
