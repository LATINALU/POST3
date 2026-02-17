-- ============================================
-- SCHEMA V2.1 - HOURLY SALES BUCKET & CATEGORY PATH
-- Optimizaciones de estructura y triggers
-- ============================================

-- ============================================
-- 1. HOURLY SALES BUCKET TABLE
-- Reemplaza el campo JSON hourlySales
-- ============================================

CREATE TABLE IF NOT EXISTS "hourly_sales_buckets" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "reportId" UUID NOT NULL REFERENCES "daily_sales_reports"(id) ON DELETE CASCADE,
    hour INT NOT NULL CHECK (hour >= 0 AND hour <= 23),
    "salesAmount" DECIMAL(12, 2) NOT NULL DEFAULT 0,
    "transactionCount" INT NOT NULL DEFAULT 0,
    "averageTicket" DECIMAL(10, 2) NOT NULL DEFAULT 0,
    "itemsSold" INT NOT NULL DEFAULT 0,
    "topProductId" UUID,
    "peakHour" BOOLEAN DEFAULT false,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW(),
    
    CONSTRAINT "uq_report_hour" UNIQUE ("reportId", hour)
);

CREATE INDEX IF NOT EXISTS "idx_hourly_buckets_report" ON "hourly_sales_buckets"("reportId");
CREATE INDEX IF NOT EXISTS "idx_hourly_buckets_peak" ON "hourly_sales_buckets"("reportId") WHERE "peakHour" = true;

-- ============================================
-- 2. TRIGGER: UPDATE HOURLY SALES ON NEW SALE
-- ============================================

CREATE OR REPLACE FUNCTION update_hourly_sales_on_sale()
RETURNS TRIGGER AS $$
DECLARE
    v_report_id UUID;
    v_date DATE;
    v_hour INT;
    v_tenant_id UUID;
BEGIN
    -- Solo procesar ventas completadas
    IF NEW.status != 'completed' THEN
        RETURN NEW;
    END IF;
    
    v_date := DATE(NEW."createdAt");
    v_hour := EXTRACT(HOUR FROM NEW."createdAt");
    v_tenant_id := NEW."tenantId";
    
    -- Obtener o crear el reporte diario
    INSERT INTO "daily_sales_reports" ("tenantId", "reportDate")
    VALUES (v_tenant_id, v_date)
    ON CONFLICT ("tenantId", "reportDate") DO NOTHING;
    
    SELECT id INTO v_report_id 
    FROM "daily_sales_reports" 
    WHERE "tenantId" = v_tenant_id AND "reportDate" = v_date;
    
    -- Actualizar o insertar bucket de la hora
    INSERT INTO "hourly_sales_buckets" (
        "reportId", hour, "salesAmount", "transactionCount", "averageTicket"
    )
    VALUES (
        v_report_id,
        v_hour,
        NEW.total,
        1,
        NEW.total
    )
    ON CONFLICT ("reportId", hour) 
    DO UPDATE SET
        "salesAmount" = "hourly_sales_buckets"."salesAmount" + NEW.total,
        "transactionCount" = "hourly_sales_buckets"."transactionCount" + 1,
        "averageTicket" = (
            "hourly_sales_buckets"."salesAmount" + NEW.total
        ) / ("hourly_sales_buckets"."transactionCount" + 1),
        "updatedAt" = NOW();
    
    -- Actualizar el reporte diario también
    UPDATE "daily_sales_reports"
    SET 
        "totalSales" = "totalSales" + NEW.total,
        "totalTax" = "totalTax" + NEW.tax,
        "totalDiscount" = "totalDiscount" + NEW.discount,
        "totalTips" = "totalTips" + NEW.tip,
        "netSales" = "netSales" + (NEW.total - NEW.tax),
        "transactionCount" = "transactionCount" + 1,
        "averageTicket" = ("totalSales" + NEW.total) / ("transactionCount" + 1),
        "cashTotal" = "cashTotal" + CASE WHEN EXISTS (
            SELECT 1 FROM "sale_payments" WHERE "saleId" = NEW.id AND method = 'cash'
        ) THEN (SELECT COALESCE(SUM(amount), 0) FROM "sale_payments" WHERE "saleId" = NEW.id AND method = 'cash') ELSE 0 END,
        "cardTotal" = "cardTotal" + CASE WHEN EXISTS (
            SELECT 1 FROM "sale_payments" WHERE "saleId" = NEW.id AND method = 'card'
        ) THEN (SELECT COALESCE(SUM(amount), 0) FROM "sale_payments" WHERE "saleId" = NEW.id AND method = 'card') ELSE 0 END,
        "calculatedAt" = NOW()
    WHERE id = v_report_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_hourly_sales ON sales;
CREATE TRIGGER trg_update_hourly_sales
    AFTER INSERT ON sales
    FOR EACH ROW
    EXECUTE FUNCTION update_hourly_sales_on_sale();

-- ============================================
-- 3. TRIGGER: UPDATE PEAK HOUR DAILY
-- ============================================

CREATE OR REPLACE FUNCTION update_peak_hours()
RETURNS TRIGGER AS $$
BEGIN
    -- Reset all peak hours for this report
    UPDATE "hourly_sales_buckets"
    SET "peakHour" = false
    WHERE "reportId" = NEW."reportId";
    
    -- Mark the hour with highest sales as peak
    UPDATE "hourly_sales_buckets"
    SET "peakHour" = true
    WHERE "reportId" = NEW."reportId"
    AND "salesAmount" = (
        SELECT MAX("salesAmount") 
        FROM "hourly_sales_buckets" 
        WHERE "reportId" = NEW."reportId"
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_peak_hours ON "hourly_sales_buckets";
CREATE TRIGGER trg_update_peak_hours
    AFTER INSERT OR UPDATE OF "salesAmount" ON "hourly_sales_buckets"
    FOR EACH ROW
    EXECUTE FUNCTION update_peak_hours();

-- ============================================
-- 4. ADD PATH COLUMN TO CATEGORIES
-- ============================================

ALTER TABLE "categories" 
ADD COLUMN IF NOT EXISTS path TEXT;

ALTER TABLE "categories"
ADD COLUMN IF NOT EXISTS depth INT DEFAULT 0;

CREATE INDEX IF NOT EXISTS "idx_categories_path" ON "categories"(path);
CREATE INDEX IF NOT EXISTS "idx_categories_depth" ON "categories"(depth);

-- ============================================
-- 5. TRIGGER: UPDATE CATEGORY PATH
-- ============================================

CREATE OR REPLACE FUNCTION update_category_path()
RETURNS TRIGGER AS $$
DECLARE
    parent_path TEXT;
    parent_depth INT;
BEGIN
    -- Si no tiene padre, es categoría raíz
    IF NEW."parentId" IS NULL THEN
        NEW.path := '/' || NEW.id;
        NEW.depth := 0;
    ELSE
        -- Obtener path y depth del padre
        SELECT path, depth INTO parent_path, parent_depth
        FROM categories 
        WHERE id = NEW."parentId";
        
        IF parent_path IS NULL THEN
            parent_path := '/' || NEW."parentId";
            parent_depth := 0;
        END IF;
        
        NEW.path := parent_path || '/' || NEW.id;
        NEW.depth := parent_depth + 1;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_category_path_insert ON categories;
CREATE TRIGGER trg_category_path_insert
    BEFORE INSERT ON categories
    FOR EACH ROW
    EXECUTE FUNCTION update_category_path();

DROP TRIGGER IF EXISTS trg_category_path_update ON categories;
CREATE TRIGGER trg_category_path_update
    BEFORE UPDATE OF "parentId" ON categories
    FOR EACH ROW
    WHEN (OLD."parentId" IS DISTINCT FROM NEW."parentId")
    EXECUTE FUNCTION update_category_path();

-- ============================================
-- 6. TRIGGER: UPDATE CHILDREN PATHS ON PARENT CHANGE
-- ============================================

CREATE OR REPLACE FUNCTION update_children_paths()
RETURNS TRIGGER AS $$
BEGIN
    -- Actualizar recursivamente todos los descendientes
    WITH RECURSIVE descendants AS (
        SELECT id, "parentId", 1 as level
        FROM categories
        WHERE "parentId" = NEW.id
        
        UNION ALL
        
        SELECT c.id, c."parentId", d.level + 1
        FROM categories c
        INNER JOIN descendants d ON c."parentId" = d.id
        WHERE d.level < 10 -- Límite de profundidad
    )
    UPDATE categories c
    SET 
        path = NEW.path || '/' || c.id,
        depth = NEW.depth + (
            SELECT level FROM descendants WHERE descendants.id = c.id
        )
    WHERE c.id IN (SELECT id FROM descendants);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_children_paths ON categories;
CREATE TRIGGER trg_update_children_paths
    AFTER UPDATE OF path ON categories
    FOR EACH ROW
    WHEN (OLD.path IS DISTINCT FROM NEW.path)
    EXECUTE FUNCTION update_children_paths();

-- ============================================
-- 7. FUNCTION: GET CATEGORY ANCESTORS
-- ============================================

CREATE OR REPLACE FUNCTION get_category_ancestors(category_id UUID)
RETURNS TABLE (
    id UUID,
    name TEXT,
    depth INT
) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE ancestors AS (
        SELECT c.id, c.name, c."parentId", 0 as level
        FROM categories c
        WHERE c.id = category_id
        
        UNION ALL
        
        SELECT p.id, p.name, p."parentId", a.level + 1
        FROM categories p
        INNER JOIN ancestors a ON p.id = a."parentId"
    )
    SELECT ancestors.id, ancestors.name::TEXT, ancestors.level as depth
    FROM ancestors
    ORDER BY level DESC;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 8. FUNCTION: GET CATEGORY DESCENDANTS
-- ============================================

CREATE OR REPLACE FUNCTION get_category_descendants(category_id UUID)
RETURNS TABLE (
    id UUID,
    name TEXT,
    depth INT
) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE descendants AS (
        SELECT c.id, c.name, 0 as level
        FROM categories c
        WHERE c.id = category_id
        
        UNION ALL
        
        SELECT c.id, c.name, d.level + 1
        FROM categories c
        INNER JOIN descendants d ON c."parentId" = d.id
        WHERE d.level < 10
    )
    SELECT descendants.id, descendants.name::TEXT, descendants.level as depth
    FROM descendants
    ORDER BY level;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 9. FUNCTION: GET CATEGORY BREADCRUMB
-- ============================================

CREATE OR REPLACE FUNCTION get_category_breadcrumb(category_id UUID)
RETURNS TEXT AS $$
DECLARE
    result TEXT;
BEGIN
    SELECT string_agg(name, ' > ' ORDER BY depth)
    INTO result
    FROM get_category_ancestors(category_id);
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 10. MIGRATE EXISTING CATEGORIES (One-time)
-- ============================================

-- Actualizar paths de categorías existentes
DO $$
DECLARE
    cat RECORD;
BEGIN
    -- Primero las raíces
    UPDATE categories
    SET path = '/' || id, depth = 0
    WHERE "parentId" IS NULL;
    
    -- Luego iterativamente los hijos (hasta 10 niveles)
    FOR i IN 1..10 LOOP
        UPDATE categories c
        SET 
            path = p.path || '/' || c.id,
            depth = p.depth + 1
        FROM categories p
        WHERE c."parentId" = p.id
        AND c.path IS NULL
        AND p.path IS NOT NULL;
        
        EXIT WHEN NOT FOUND;
    END LOOP;
END $$;

-- ============================================
-- 11. VIEW: HOURLY SALES SUMMARY
-- ============================================

CREATE OR REPLACE VIEW v_hourly_sales_summary AS
SELECT 
    dsr."tenantId",
    dsr."reportDate",
    hsb.hour,
    hsb."salesAmount",
    hsb."transactionCount",
    hsb."averageTicket",
    hsb."peakHour",
    CASE 
        WHEN hsb.hour BETWEEN 6 AND 11 THEN 'morning'
        WHEN hsb.hour BETWEEN 12 AND 17 THEN 'afternoon'
        WHEN hsb.hour BETWEEN 18 AND 22 THEN 'evening'
        ELSE 'night'
    END as time_period
FROM "hourly_sales_buckets" hsb
JOIN "daily_sales_reports" dsr ON hsb."reportId" = dsr.id;

-- ============================================
-- 12. VIEW: CATEGORY TREE
-- ============================================

CREATE OR REPLACE VIEW v_category_tree AS
SELECT 
    c.id,
    c."tenantId",
    c.name,
    c."parentId",
    c.path,
    c.depth,
    c."isActive",
    get_category_breadcrumb(c.id) as breadcrumb,
    (SELECT COUNT(*) FROM categories WHERE "parentId" = c.id) as children_count,
    (SELECT COUNT(*) FROM products WHERE "categoryId" = c.id AND "isActive" = true) as products_count
FROM categories c;
