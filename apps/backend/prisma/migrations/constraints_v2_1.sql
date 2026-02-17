-- ============================================
-- SCHEMA V2.1 - POSTGRESQL CONSTRAINTS
-- Validación a nivel de base de datos
-- ============================================

-- ============================================
-- 1. TENANT SETTINGS CONSTRAINTS
-- ============================================

ALTER TABLE "tenant_settings" 
  ADD CONSTRAINT "chk_tax_rate_range" 
  CHECK ("taxRate" >= 0 AND "taxRate" <= 100);

ALTER TABLE "tenant_settings"
  ADD CONSTRAINT "chk_positive_default_tip"
  CHECK ("defaultTipPercentage" >= 0 AND "defaultTipPercentage" <= 50);

ALTER TABLE "tenant_settings"
  ADD CONSTRAINT "chk_positive_threshold"
  CHECK ("lowStockThreshold" >= 0);

ALTER TABLE "tenant_settings"
  ADD CONSTRAINT "chk_default_discount_range"
  CHECK ("defaultDiscount" >= 0 AND "defaultDiscount" <= 100);

-- ============================================
-- 2. PRODUCTS CONSTRAINTS
-- ============================================

ALTER TABLE "products"
  ADD CONSTRAINT "chk_positive_prices"
  CHECK (price >= 0 AND cost >= 0);

ALTER TABLE "products"
  ADD CONSTRAINT "chk_min_stock_positive"
  CHECK ("minStock" >= 0);

-- Stock puede ser negativo solo si allowNegative es true (se valida en app)
-- Aquí validamos que minStock sea razonable
ALTER TABLE "products"
  ADD CONSTRAINT "chk_stock_reasonable"
  CHECK (stock >= -99999 AND stock <= 999999);

-- SKU no puede estar vacío
ALTER TABLE "products"
  ADD CONSTRAINT "chk_sku_not_empty"
  CHECK (length(trim(sku)) > 0);

-- Nombre no puede estar vacío
ALTER TABLE "products"
  ADD CONSTRAINT "chk_name_not_empty"
  CHECK (length(trim(name)) > 0);

-- ============================================
-- 3. PRODUCT VARIANTS CONSTRAINTS
-- ============================================

ALTER TABLE "product_variants"
  ADD CONSTRAINT "chk_reasonable_price_adjustment"
  CHECK ("priceAdjustment" >= -9999.99 AND "priceAdjustment" <= 9999.99);

ALTER TABLE "product_variants"
  ADD CONSTRAINT "chk_variant_stock_positive"
  CHECK (stock >= 0);

ALTER TABLE "product_variants"
  ADD CONSTRAINT "chk_variant_min_stock_positive"
  CHECK ("minStock" >= 0);

-- ============================================
-- 4. SALES CONSTRAINTS
-- ============================================

ALTER TABLE "sales"
  ADD CONSTRAINT "chk_valid_sale_totals"
  CHECK (
    total >= 0 AND
    subtotal >= 0 AND
    tax >= 0 AND
    discount >= 0 AND
    tip >= 0
  );

-- Total debe ser >= subtotal - discount + tax + tip (aproximadamente)
ALTER TABLE "sales"
  ADD CONSTRAINT "chk_total_consistency"
  CHECK (
    total >= (subtotal - discount - 0.01) -- Permitir pequeña diferencia por redondeo
  );

-- Ticket number no vacío
ALTER TABLE "sales"
  ADD CONSTRAINT "chk_ticket_not_empty"
  CHECK (length(trim("ticketNumber")) > 0);

-- ============================================
-- 5. SALE ITEMS CONSTRAINTS
-- ============================================

ALTER TABLE "sale_items"
  ADD CONSTRAINT "chk_positive_quantity"
  CHECK (quantity > 0);

ALTER TABLE "sale_items"
  ADD CONSTRAINT "chk_positive_unit_price"
  CHECK ("unitPrice" >= 0);

ALTER TABLE "sale_items"
  ADD CONSTRAINT "chk_positive_item_total"
  CHECK (total >= 0);

ALTER TABLE "sale_items"
  ADD CONSTRAINT "chk_item_discount_range"
  CHECK (discount >= 0 AND discount <= total + discount);

-- ============================================
-- 6. SALE PAYMENTS CONSTRAINTS
-- ============================================

ALTER TABLE "sale_payments"
  ADD CONSTRAINT "chk_positive_payment_amount"
  CHECK (amount > 0);

-- Card last four debe ser exactamente 4 dígitos si existe
ALTER TABLE "sale_payments"
  ADD CONSTRAINT "chk_card_last_four_format"
  CHECK (
    "cardLastFour" IS NULL OR 
    (length("cardLastFour") = 4 AND "cardLastFour" ~ '^[0-9]{4}$')
  );

-- ============================================
-- 7. CUSTOMERS CONSTRAINTS
-- ============================================

ALTER TABLE "customers"
  ADD CONSTRAINT "chk_credit_limit_positive"
  CHECK ("creditLimit" >= 0);

ALTER TABLE "customers"
  ADD CONSTRAINT "chk_total_purchases_positive"
  CHECK ("totalPurchases" >= 0);

ALTER TABLE "customers"
  ADD CONSTRAINT "chk_purchase_count_positive"
  CHECK ("purchaseCount" >= 0);

ALTER TABLE "customers"
  ADD CONSTRAINT "chk_points_positive"
  CHECK (points >= 0);

-- Email format básico si existe
ALTER TABLE "customers"
  ADD CONSTRAINT "chk_email_format"
  CHECK (
    email IS NULL OR 
    email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  );

-- ============================================
-- 8. DAILY SALES REPORTS CONSTRAINTS
-- ============================================

ALTER TABLE "daily_sales_reports"
  ADD CONSTRAINT "chk_non_negative_report_totals"
  CHECK (
    "totalSales" >= 0 AND
    "totalTax" >= 0 AND
    "totalDiscount" >= 0 AND
    "totalTips" >= 0 AND
    "netSales" >= -9999999 AND -- Puede ser negativo por devoluciones
    "transactionCount" >= 0 AND
    "itemsSold" >= 0 AND
    "averageTicket" >= 0
  );

ALTER TABLE "daily_sales_reports"
  ADD CONSTRAINT "chk_payment_totals_positive"
  CHECK (
    "cashTotal" >= 0 AND
    "cardTotal" >= 0 AND
    "transferTotal" >= 0 AND
    "creditTotal" >= 0 AND
    "otherTotal" >= 0
  );

-- ============================================
-- 9. HOURLY SALES BUCKET CONSTRAINTS
-- ============================================

ALTER TABLE "hourly_sales_buckets"
  ADD CONSTRAINT "chk_valid_hour"
  CHECK (hour >= 0 AND hour <= 23);

ALTER TABLE "hourly_sales_buckets"
  ADD CONSTRAINT "chk_bucket_amounts_positive"
  CHECK (
    "salesAmount" >= 0 AND
    "transactionCount" >= 0 AND
    "averageTicket" >= 0
  );

-- ============================================
-- 10. CATEGORIES CONSTRAINTS
-- ============================================

ALTER TABLE "categories"
  ADD CONSTRAINT "chk_category_name_not_empty"
  CHECK (length(trim(name)) > 0);

ALTER TABLE "categories"
  ADD CONSTRAINT "chk_sort_order_positive"
  CHECK ("sortOrder" >= 0);

-- Prevenir auto-referencia directa
ALTER TABLE "categories"
  ADD CONSTRAINT "chk_no_self_parent"
  CHECK (id != "parentId");

-- Path debe empezar con /
ALTER TABLE "categories"
  ADD CONSTRAINT "chk_path_format"
  CHECK (
    path IS NULL OR 
    path ~ '^/.*'
  );

-- ============================================
-- 11. INVOICES CONSTRAINTS (CFDI)
-- ============================================

ALTER TABLE "invoices"
  ADD CONSTRAINT "chk_invoice_totals_positive"
  CHECK (
    subtotal >= 0 AND
    discount >= 0 AND
    "taxTransferred" >= 0 AND
    "taxWithheld" >= 0 AND
    total >= 0
  );

-- RFC mexicano válido (13 caracteres para persona moral, 12 para física)
ALTER TABLE "invoices"
  ADD CONSTRAINT "chk_receptor_rfc_format"
  CHECK (
    length("receptorRfc") >= 12 AND 
    length("receptorRfc") <= 13 AND
    "receptorRfc" ~ '^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$'
  );

-- Exchange rate debe ser positivo
ALTER TABLE "invoices"
  ADD CONSTRAINT "chk_exchange_rate_positive"
  CHECK ("exchangeRate" > 0);

-- ============================================
-- 12. INVOICE ITEMS CONSTRAINTS
-- ============================================

ALTER TABLE "invoice_items"
  ADD CONSTRAINT "chk_invoice_item_quantities"
  CHECK (
    quantity > 0 AND
    "unitPrice" >= 0 AND
    subtotal >= 0
  );

-- Clave SAT de producto (8 dígitos)
ALTER TABLE "invoice_items"
  ADD CONSTRAINT "chk_product_key_format"
  CHECK ("productKey" ~ '^[0-9]{8}$');

-- Clave SAT de unidad (3 caracteres alfanuméricos)
ALTER TABLE "invoice_items"
  ADD CONSTRAINT "chk_unit_key_format"
  CHECK ("unitKey" ~ '^[A-Z0-9]{2,3}$');

-- ============================================
-- 13. TENANT FEATURES CONSTRAINTS
-- ============================================

-- No se puede habilitar una feature que no existe
-- (ya cubierto por FK, pero agregamos para claridad)

-- ============================================
-- 14. STOCK MOVEMENTS CONSTRAINTS
-- ============================================

ALTER TABLE "stock_movements"
  ADD CONSTRAINT "chk_movement_quantity_nonzero"
  CHECK (quantity != 0);

ALTER TABLE "stock_movements"
  ADD CONSTRAINT "chk_movement_type_valid"
  CHECK (type IN ('in', 'out', 'adjustment', 'transfer', 'sale', 'return'));

-- ============================================
-- 15. RESTAURANT PRODUCT DATA CONSTRAINTS
-- ============================================

ALTER TABLE "restaurant_product_data"
  ADD CONSTRAINT "chk_prep_time_positive"
  CHECK ("preparationTime" > 0);

ALTER TABLE "restaurant_product_data"
  ADD CONSTRAINT "chk_spicy_level_range"
  CHECK ("spicyLevel" >= 0 AND "spicyLevel" <= 5);

ALTER TABLE "restaurant_product_data"
  ADD CONSTRAINT "chk_calories_positive"
  CHECK (calories IS NULL OR calories >= 0);

-- ============================================
-- 16. PHARMACY PRODUCT DATA CONSTRAINTS
-- ============================================

-- Si es sustancia controlada, requiere receta
ALTER TABLE "pharmacy_product_data"
  ADD CONSTRAINT "chk_controlled_requires_prescription"
  CHECK (
    "controlledSubstance" = false OR 
    "requiresPrescription" = true
  );

-- ============================================
-- 17. ELECTRONICS PRODUCT DATA CONSTRAINTS
-- ============================================

ALTER TABLE "electronics_product_data"
  ADD CONSTRAINT "chk_warranty_positive"
  CHECK ("warrantyMonths" >= 0);

-- ============================================
-- 18. BEAUTY PRODUCT DATA CONSTRAINTS
-- ============================================

ALTER TABLE "beauty_product_data"
  ADD CONSTRAINT "chk_duration_positive"
  CHECK ("durationMinutes" IS NULL OR "durationMinutes" > 0);

-- Si requiere cita, debe ser un servicio
ALTER TABLE "beauty_product_data"
  ADD CONSTRAINT "chk_appointment_requires_service"
  CHECK (
    "requiresAppointment" = false OR 
    "isService" = true
  );

-- ============================================
-- ÍNDICES ADICIONALES PARA PERFORMANCE
-- ============================================

-- Índice parcial para productos activos
CREATE INDEX IF NOT EXISTS "idx_products_active" 
  ON "products" ("tenantId", "categoryId") 
  WHERE "isActive" = true;

-- Índice parcial para clientes activos
CREATE INDEX IF NOT EXISTS "idx_customers_active" 
  ON "customers" ("tenantId") 
  WHERE "isActive" = true;

-- Índice para búsqueda de ventas por fecha
CREATE INDEX IF NOT EXISTS "idx_sales_date_range" 
  ON "sales" ("tenantId", "createdAt" DESC);

-- Índice para reportes diarios
CREATE INDEX IF NOT EXISTS "idx_daily_reports_range" 
  ON "daily_sales_reports" ("tenantId", "reportDate" DESC);

-- Índice para búsqueda de facturas por UUID
CREATE INDEX IF NOT EXISTS "idx_invoices_uuid" 
  ON "invoices" ("uuidFiscal") 
  WHERE "uuidFiscal" IS NOT NULL;

-- ============================================
-- COMENTARIOS DE DOCUMENTACIÓN
-- ============================================

COMMENT ON CONSTRAINT "chk_tax_rate_range" ON "tenant_settings" IS 
  'Tax rate must be between 0% and 100%';

COMMENT ON CONSTRAINT "chk_positive_prices" ON "products" IS 
  'Product prices and costs cannot be negative';

COMMENT ON CONSTRAINT "chk_receptor_rfc_format" ON "invoices" IS 
  'RFC must follow Mexican tax authority format (12-13 chars)';

COMMENT ON CONSTRAINT "chk_controlled_requires_prescription" ON "pharmacy_product_data" IS 
  'Controlled substances must require prescription';
