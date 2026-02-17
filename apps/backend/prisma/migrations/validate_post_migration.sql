-- ============================================
-- SCHEMA V2.1 - POST-MIGRATION VALIDATION SCRIPT
-- Ejecutar después de aplicar todas las migraciones
-- ============================================

DO $$
DECLARE
    v_tenant_count INTEGER;
    v_orphaned_count INTEGER;
    v_invalid_count INTEGER;
    v_error_count INTEGER := 0;
    v_warning_count INTEGER := 0;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '╔══════════════════════════════════════════════════════════════╗';
    RAISE NOTICE '║     VALIDACIÓN POST-MIGRACIÓN SCHEMA v2.1                    ║';
    RAISE NOTICE '║     NovaPoint POS System                                     ║';
    RAISE NOTICE '╚══════════════════════════════════════════════════════════════╝';
    RAISE NOTICE '';

    -- ============================================
    -- 1. VERIFICAR TENANT SETTINGS
    -- ============================================
    RAISE NOTICE '━━━ 1. TENANT SETTINGS ━━━';
    
    SELECT COUNT(*) INTO v_tenant_count FROM tenants;
    
    SELECT COUNT(*) INTO v_orphaned_count 
    FROM tenants t 
    LEFT JOIN tenant_settings ts ON t.id = ts."tenantId" 
    WHERE ts."tenantId" IS NULL;
    
    IF v_orphaned_count > 0 THEN
        RAISE WARNING '❌ Tenants sin settings: % de %', v_orphaned_count, v_tenant_count;
        v_error_count := v_error_count + 1;
        
        -- Auto-fix: crear settings faltantes
        INSERT INTO tenant_settings ("tenantId")
        SELECT t.id FROM tenants t
        LEFT JOIN tenant_settings ts ON t.id = ts."tenantId"
        WHERE ts."tenantId" IS NULL;
        
        RAISE NOTICE '   ✅ Auto-fix aplicado: settings creados';
    ELSE
        RAISE NOTICE '✅ Todos los tenants tienen settings (% total)', v_tenant_count;
    END IF;

    -- ============================================
    -- 2. VERIFICAR TENANT FEATURES
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 2. TENANT FEATURES ━━━';
    
    SELECT COUNT(*) INTO v_orphaned_count
    FROM tenants t
    LEFT JOIN tenant_features tf ON t.id = tf."tenantId"
    WHERE tf.id IS NULL;
    
    IF v_orphaned_count > 0 THEN
        RAISE WARNING '⚠️  Tenants sin features asignadas: %', v_orphaned_count;
        v_warning_count := v_warning_count + 1;
    ELSE
        RAISE NOTICE '✅ Todos los tenants tienen al menos una feature';
    END IF;

    -- ============================================
    -- 3. VERIFICAR PRODUCTOS SIN MIGRAR
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 3. MIGRACIÓN DE PRODUCTOS ━━━';
    
    SELECT COUNT(*) INTO v_invalid_count 
    FROM products 
    WHERE "specificData" IS NOT NULL 
    AND "specificData"::text != '{}' 
    AND "specificData"::text != 'null';
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '⚠️  Productos con specificData no migrado: %', v_invalid_count;
        v_warning_count := v_warning_count + 1;
    ELSE
        RAISE NOTICE '✅ Todos los productos migrados (specificData vacío)';
    END IF;

    -- ============================================
    -- 4. VERIFICAR INTEGRIDAD DE PAGOS
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 4. INTEGRIDAD DE PAGOS ━━━';
    
    -- Ventas completadas sin pagos
    SELECT COUNT(*) INTO v_invalid_count
    FROM sales s
    LEFT JOIN sale_payments sp ON s.id = sp."saleId"
    WHERE s.status = 'completed' AND sp.id IS NULL;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Ventas completadas sin pagos: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Todas las ventas completadas tienen pagos';
    END IF;
    
    -- Verificar que suma de pagos = total de venta
    SELECT COUNT(*) INTO v_invalid_count
    FROM sales s
    JOIN (
        SELECT "saleId", SUM(amount) as total_payments
        FROM sale_payments
        GROUP BY "saleId"
    ) sp ON s.id = sp."saleId"
    WHERE ABS(s.total - sp.total_payments) > 0.01;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '⚠️  Ventas con discrepancia en pagos: %', v_invalid_count;
        v_warning_count := v_warning_count + 1;
    ELSE
        RAISE NOTICE '✅ Montos de pagos coinciden con totales de ventas';
    END IF;

    -- ============================================
    -- 5. VERIFICAR CONSTRAINTS DE NEGOCIO
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 5. CONSTRAINTS DE NEGOCIO ━━━';
    
    -- Tax rate válido
    SELECT COUNT(*) INTO v_invalid_count
    FROM tenant_settings 
    WHERE "taxRate" < 0 OR "taxRate" > 100;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Tenants con taxRate inválido: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Constraints de taxRate válidos';
    END IF;
    
    -- Precios positivos
    SELECT COUNT(*) INTO v_invalid_count
    FROM products 
    WHERE price < 0 OR cost < 0;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Productos con precios negativos: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Todos los precios de productos son válidos';
    END IF;

    -- ============================================
    -- 6. VERIFICAR JERARQUÍA DE CATEGORÍAS
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 6. JERARQUÍA DE CATEGORÍAS ━━━';
    
    -- Auto-referencia directa
    SELECT COUNT(*) INTO v_invalid_count
    FROM categories
    WHERE id = "parentId";
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Categorías con auto-referencia: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Sin auto-referencias en categorías';
    END IF;
    
    -- Referencias circulares (hasta 10 niveles)
    WITH RECURSIVE hierarchy AS (
        SELECT id, "parentId", 1 as level, ARRAY[id] as path
        FROM categories
        WHERE "parentId" IS NOT NULL
        
        UNION ALL
        
        SELECT c.id, c."parentId", h.level + 1, h.path || c.id
        FROM categories c
        JOIN hierarchy h ON c."parentId" = h.id
        WHERE h.level < 10
        AND NOT c.id = ANY(h.path)
    )
    SELECT COUNT(*) INTO v_invalid_count
    FROM hierarchy
    WHERE level = 10;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '⚠️  Posibles ciclos en jerarquía de categorías: %', v_invalid_count;
        v_warning_count := v_warning_count + 1;
    ELSE
        RAISE NOTICE '✅ Jerarquía de categorías sin ciclos';
    END IF;
    
    -- Verificar paths de categorías
    SELECT COUNT(*) INTO v_invalid_count
    FROM categories
    WHERE path IS NULL;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '⚠️  Categorías sin path calculado: %', v_invalid_count;
        v_warning_count := v_warning_count + 1;
    ELSE
        RAISE NOTICE '✅ Todas las categorías tienen path calculado';
    END IF;

    -- ============================================
    -- 7. VERIFICAR CLOSURE TABLE
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 7. CATEGORY CLOSURE TABLE ━━━';
    
    -- Categorías sin entrada en closure
    SELECT COUNT(*) INTO v_invalid_count
    FROM categories c
    LEFT JOIN category_closure cc ON c.id = cc."descendantId" AND c.id = cc."ancestorId"
    WHERE cc."ancestorId" IS NULL;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '⚠️  Categorías sin self-reference en closure: %', v_invalid_count;
        v_warning_count := v_warning_count + 1;
    ELSE
        RAISE NOTICE '✅ Closure table completa';
    END IF;

    -- ============================================
    -- 8. VERIFICAR REPORTES DIARIOS
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 8. REPORTES DIARIOS ━━━';
    
    -- Reportes con totales negativos
    SELECT COUNT(*) INTO v_invalid_count
    FROM daily_sales_reports
    WHERE "totalSales" < 0 OR "transactionCount" < 0;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Reportes con valores negativos: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Todos los reportes tienen valores válidos';
    END IF;

    -- ============================================
    -- 9. VERIFICAR HOURLY BUCKETS
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 9. HOURLY SALES BUCKETS ━━━';
    
    -- Buckets con hora inválida
    SELECT COUNT(*) INTO v_invalid_count
    FROM hourly_sales_buckets
    WHERE hour < 0 OR hour > 23;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Buckets con hora inválida: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Todos los hourly buckets tienen horas válidas';
    END IF;

    -- ============================================
    -- 10. VERIFICAR FACTURAS (CFDI)
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 10. FACTURAS (CFDI) ━━━';
    
    -- Facturas timbradas sin UUID
    SELECT COUNT(*) INTO v_invalid_count
    FROM invoices
    WHERE status = 'stamped' AND "uuidFiscal" IS NULL;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Facturas timbradas sin UUID fiscal: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Facturas timbradas tienen UUID fiscal';
    END IF;

    -- ============================================
    -- 11. VERIFICAR ÍNDICES CRÍTICOS
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 11. ÍNDICES CRÍTICOS ━━━';
    
    -- Verificar existencia de índices importantes
    IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_products_active') THEN
        RAISE NOTICE '✅ Índice idx_products_active existe';
    ELSE
        RAISE WARNING '⚠️  Falta índice idx_products_active';
        v_warning_count := v_warning_count + 1;
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_sales_date_range') THEN
        RAISE NOTICE '✅ Índice idx_sales_date_range existe';
    ELSE
        RAISE WARNING '⚠️  Falta índice idx_sales_date_range';
        v_warning_count := v_warning_count + 1;
    END IF;

    -- ============================================
    -- 12. VERIFICAR FOREIGN KEYS
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '━━━ 12. INTEGRIDAD REFERENCIAL ━━━';
    
    -- Productos huérfanos (sin tenant válido)
    SELECT COUNT(*) INTO v_invalid_count
    FROM products p
    LEFT JOIN tenants t ON p."tenantId" = t.id
    WHERE t.id IS NULL;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Productos sin tenant válido: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Todos los productos tienen tenant válido';
    END IF;
    
    -- Productos sin categoría válida
    SELECT COUNT(*) INTO v_invalid_count
    FROM products p
    LEFT JOIN categories c ON p."categoryId" = c.id
    WHERE c.id IS NULL;
    
    IF v_invalid_count > 0 THEN
        RAISE WARNING '❌ Productos sin categoría válida: %', v_invalid_count;
        v_error_count := v_error_count + 1;
    ELSE
        RAISE NOTICE '✅ Todos los productos tienen categoría válida';
    END IF;

    -- ============================================
    -- RESUMEN FINAL
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE '╔══════════════════════════════════════════════════════════════╗';
    RAISE NOTICE '║                    RESUMEN DE VALIDACIÓN                     ║';
    RAISE NOTICE '╠══════════════════════════════════════════════════════════════╣';
    
    IF v_error_count = 0 AND v_warning_count = 0 THEN
        RAISE NOTICE '║  ✅ VALIDACIÓN EXITOSA - Sin errores ni advertencias        ║';
    ELSIF v_error_count = 0 THEN
        RAISE NOTICE '║  ⚠️  VALIDACIÓN CON ADVERTENCIAS                            ║';
        RAISE NOTICE '║     Errores críticos: 0                                     ║';
        RAISE NOTICE '║     Advertencias: %                                          ║', v_warning_count;
    ELSE
        RAISE NOTICE '║  ❌ VALIDACIÓN FALLIDA                                      ║';
        RAISE NOTICE '║     Errores críticos: %                                      ║', v_error_count;
        RAISE NOTICE '║     Advertencias: %                                          ║', v_warning_count;
    END IF;
    
    RAISE NOTICE '╚══════════════════════════════════════════════════════════════╝';
    RAISE NOTICE '';
    
    -- Si hay errores críticos, lanzar excepción
    IF v_error_count > 0 THEN
        RAISE EXCEPTION 'Validación fallida con % errores críticos. Revisar logs arriba.', v_error_count;
    END IF;
    
END $$;

-- ============================================
-- QUERIES ÚTILES DE DIAGNÓSTICO
-- ============================================

-- Ver estadísticas de tablas
-- SELECT 
--     schemaname,
--     relname as table_name,
--     n_live_tup as row_count
-- FROM pg_stat_user_tables
-- ORDER BY n_live_tup DESC;

-- Ver tamaño de tablas
-- SELECT
--     relname as table_name,
--     pg_size_pretty(pg_total_relation_size(relid)) as total_size
-- FROM pg_catalog.pg_statio_user_tables
-- ORDER BY pg_total_relation_size(relid) DESC;

-- Ver índices no utilizados
-- SELECT
--     schemaname || '.' || relname as table,
--     indexrelname as index,
--     pg_size_pretty(pg_relation_size(i.indexrelid)) as index_size,
--     idx_scan as times_used
-- FROM pg_stat_user_indexes i
-- JOIN pg_index USING (indexrelid)
-- WHERE idx_scan < 50
-- ORDER BY pg_relation_size(i.indexrelid) DESC;
