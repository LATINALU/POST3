/**
 * Migration Script: Schema v2.0 → v2.1
 * 
 * Este script migra datos existentes a la nueva estructura:
 * 1. hourlySales JSON → HourlySalesBucket table
 * 2. Category paths calculation
 * 3. Sale payments from legacy
 * 4. Tenant features from JSON
 * 5. Product specific data migration
 * 
 * Ejecutar con: npx ts-node src/scripts/migrate-to-v2_1.ts
 */

import { PrismaClient, BusinessType } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

interface MigrationResult {
  phase: string;
  success: boolean;
  recordsProcessed: number;
  errors: string[];
  duration: number;
}

const results: MigrationResult[] = [];

async function logPhase(phase: string, fn: () => Promise<number>): Promise<void> {
  console.log(`\n━━━ ${phase} ━━━`);
  const start = Date.now();
  const errors: string[] = [];
  let recordsProcessed = 0;

  try {
    recordsProcessed = await fn();
    console.log(`✅ Completado: ${recordsProcessed} registros procesados`);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    errors.push(errorMsg);
    console.error(`❌ Error: ${errorMsg}`);
  }

  results.push({
    phase,
    success: errors.length === 0,
    recordsProcessed,
    errors,
    duration: Date.now() - start,
  });
}

// ============================================
// PHASE 1: MIGRATE HOURLY SALES JSON
// ============================================

async function migrateHourlySales(): Promise<number> {
  let processed = 0;

  const reports = await prisma.dailySalesReport.findMany({
    where: {
      hourlySales: { not: null },
    },
  });

  console.log(`  Encontrados ${reports.length} reportes con hourlySales JSON`);

  for (const report of reports) {
    if (!report.hourlySales) continue;

    const hourlyData = report.hourlySales as Record<string, any>;

    for (const [hourStr, data] of Object.entries(hourlyData)) {
      const hour = parseInt(hourStr, 10);
      if (isNaN(hour) || hour < 0 || hour > 23) continue;

      try {
        await prisma.hourlySalesBucket.upsert({
          where: {
            reportId_hour: {
              reportId: report.id,
              hour,
            },
          },
          update: {
            salesAmount: data.salesAmount || data.sales || 0,
            transactionCount: data.transactionCount || data.transactions || 0,
            averageTicket: data.averageTicket || 0,
          },
          create: {
            reportId: report.id,
            hour,
            salesAmount: data.salesAmount || data.sales || 0,
            transactionCount: data.transactionCount || data.transactions || 0,
            averageTicket: data.averageTicket || 0,
          },
        });
        processed++;
      } catch (error) {
        console.warn(`  ⚠️ Error en reporte ${report.id}, hora ${hour}`);
      }
    }
  }

  return processed;
}

// ============================================
// PHASE 2: CALCULATE CATEGORY PATHS
// ============================================

async function calculateCategoryPaths(): Promise<number> {
  let processed = 0;

  // First, update root categories
  const rootCategories = await prisma.category.findMany({
    where: { parentId: null },
  });

  for (const category of rootCategories) {
    await prisma.category.update({
      where: { id: category.id },
      data: {
        path: `/${category.id}`,
        depth: 0,
      },
    });
    processed++;
  }

  // Then iteratively update children (up to 10 levels)
  for (let level = 1; level <= 10; level++) {
    const children = await prisma.$queryRaw<Array<{ id: string; parentId: string }>>`
      SELECT c.id, c."parentId"
      FROM categories c
      JOIN categories p ON c."parentId" = p.id
      WHERE c.path IS NULL AND p.path IS NOT NULL
    `;

    if (children.length === 0) break;

    for (const child of children) {
      const parent = await prisma.category.findUnique({
        where: { id: child.parentId },
        select: { path: true, depth: true },
      });

      if (parent?.path) {
        await prisma.category.update({
          where: { id: child.id },
          data: {
            path: `${parent.path}/${child.id}`,
            depth: (parent.depth || 0) + 1,
          },
        });
        processed++;
      }
    }
  }

  return processed;
}

// ============================================
// PHASE 3: MIGRATE TENANT FEATURES FROM JSON
// ============================================

async function migrateTenantFeatures(): Promise<number> {
  let processed = 0;

  // Get all features
  const features = await prisma.feature.findMany();
  const featureMap = new Map(features.map(f => [f.key, f.id]));

  // Get tenants with JSON features
  const tenants = await prisma.tenant.findMany({
    select: {
      id: true,
      features: true,
      businessType: true,
    },
  });

  for (const tenant of tenants) {
    const jsonFeatures = tenant.features as Record<string, boolean> | null;
    
    if (!jsonFeatures || Object.keys(jsonFeatures).length === 0) {
      // Assign default features based on business type
      const defaultFeatures = getDefaultFeaturesForBusinessType(tenant.businessType);
      
      for (const featureKey of defaultFeatures) {
        const featureId = featureMap.get(featureKey);
        if (featureId) {
          try {
            await prisma.tenantFeature.upsert({
              where: {
                tenantId_featureId: {
                  tenantId: tenant.id,
                  featureId,
                },
              },
              update: { enabled: true },
              create: {
                tenantId: tenant.id,
                featureId,
                enabled: true,
              },
            });
            processed++;
          } catch (error) {
            // Ignore duplicates
          }
        }
      }
    } else {
      // Migrate existing JSON features
      for (const [key, enabled] of Object.entries(jsonFeatures)) {
        const featureId = featureMap.get(key);
        if (featureId) {
          try {
            await prisma.tenantFeature.upsert({
              where: {
                tenantId_featureId: {
                  tenantId: tenant.id,
                  featureId,
                },
              },
              update: { enabled: Boolean(enabled) },
              create: {
                tenantId: tenant.id,
                featureId,
                enabled: Boolean(enabled),
              },
            });
            processed++;
          } catch (error) {
            // Ignore duplicates
          }
        }
      }
    }
  }

  return processed;
}

function getDefaultFeaturesForBusinessType(businessType: BusinessType): string[] {
  const baseFeatures = ['inventory', 'sales', 'customers', 'reports', 'tickets'];

  const typeSpecificFeatures: Record<BusinessType, string[]> = {
    restaurant: [...baseFeatures, 'tables', 'orders', 'kitchen', 'tips', 'split_bills'],
    grocery: [...baseFeatures, 'barcode', 'expiry_dates', 'stock_alerts'],
    hardware: [...baseFeatures, 'barcode', 'stock_alerts'],
    clothing: [...baseFeatures, 'sizes_colors', 'barcode'],
    electronics: [...baseFeatures, 'serial_tracking', 'warranties', 'barcode'],
    pharmacy_otc: [...baseFeatures, 'expiry_dates', 'lot_tracking', 'barcode'],
    beauty: [...baseFeatures, 'appointments', 'services'],
    bakery: [...baseFeatures, 'expiry_dates'],
    cleaning: [...baseFeatures],
    stationery: [...baseFeatures, 'barcode'],
    general: baseFeatures,
  };

  return typeSpecificFeatures[businessType] || baseFeatures;
}

// ============================================
// PHASE 4: MIGRATE SALE PAYMENTS
// ============================================

async function migrateSalePayments(): Promise<number> {
  let processed = 0;

  // Find sales without payments
  const salesWithoutPayments = await prisma.$queryRaw<Array<{ id: string; total: number; paymentMethod: string }>>`
    SELECT s.id, s.total, s."paymentMethod"
    FROM sales s
    LEFT JOIN sale_payments sp ON s.id = sp."saleId"
    WHERE sp.id IS NULL AND s.status = 'completed'
  `;

  console.log(`  Encontradas ${salesWithoutPayments.length} ventas sin pagos registrados`);

  for (const sale of salesWithoutPayments) {
    try {
      await prisma.salePayment.create({
        data: {
          saleId: sale.id,
          method: sale.paymentMethod as any,
          amount: sale.total,
        },
      });
      processed++;
    } catch (error) {
      console.warn(`  ⚠️ Error migrando pago para venta ${sale.id}`);
    }
  }

  return processed;
}

// ============================================
// PHASE 5: CREATE TENANT SETTINGS
// ============================================

async function createMissingTenantSettings(): Promise<number> {
  let processed = 0;

  const tenantsWithoutSettings = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT t.id
    FROM tenants t
    LEFT JOIN tenant_settings ts ON t.id = ts."tenantId"
    WHERE ts."tenantId" IS NULL
  `;

  console.log(`  Encontrados ${tenantsWithoutSettings.length} tenants sin settings`);

  for (const tenant of tenantsWithoutSettings) {
    try {
      await prisma.tenantSettings.create({
        data: {
          tenantId: tenant.id,
        },
      });
      processed++;
    } catch (error) {
      // Ignore if already exists
    }
  }

  return processed;
}

// ============================================
// PHASE 6: MIGRATE PRODUCT SPECIFIC DATA
// ============================================

async function migrateProductSpecificData(): Promise<number> {
  let processed = 0;

  // Get products with specificData
  const products = await prisma.product.findMany({
    where: {
      specificData: { not: null },
    },
    include: {
      tenant: {
        select: { businessType: true },
      },
    },
  });

  console.log(`  Encontrados ${products.length} productos con specificData`);

  for (const product of products) {
    const data = product.specificData as Record<string, any>;
    if (!data || Object.keys(data).length === 0) continue;

    try {
      switch (product.tenant.businessType) {
        case 'clothing':
          await prisma.clothingProductData.upsert({
            where: { productId: product.id },
            update: {
              sizes: data.sizes || [],
              colors: data.colors || [],
              material: data.material,
              brand: data.brand,
              season: data.season,
              gender: data.gender,
            },
            create: {
              productId: product.id,
              sizes: data.sizes || [],
              colors: data.colors || [],
              material: data.material,
              brand: data.brand,
              season: data.season,
              gender: data.gender,
            },
          });
          processed++;
          break;

        case 'electronics':
          await prisma.electronicsProductData.upsert({
            where: { productId: product.id },
            update: {
              brand: data.brand,
              model: data.model,
              serialTracking: data.serialTracking || false,
              warrantyMonths: data.warrantyMonths || 12,
            },
            create: {
              productId: product.id,
              brand: data.brand,
              model: data.model,
              serialTracking: data.serialTracking || false,
              warrantyMonths: data.warrantyMonths || 12,
            },
          });
          processed++;
          break;

        case 'restaurant':
          await prisma.restaurantProductData.upsert({
            where: { productId: product.id },
            update: {
              preparationTime: data.preparationTime || 15,
              preparationZone: data.preparationZone || data.zone,
              allergens: data.allergens || [],
              isVegetarian: data.isVegetarian || false,
              isVegan: data.isVegan || false,
              spicyLevel: data.spicyLevel || 0,
            },
            create: {
              productId: product.id,
              preparationTime: data.preparationTime || 15,
              preparationZone: data.preparationZone || data.zone,
              allergens: data.allergens || [],
              isVegetarian: data.isVegetarian || false,
              isVegan: data.isVegan || false,
              spicyLevel: data.spicyLevel || 0,
            },
          });
          processed++;
          break;

        case 'pharmacy_otc':
          await prisma.pharmacyProductData.upsert({
            where: { productId: product.id },
            update: {
              activeIngredient: data.activeIngredient,
              dosage: data.dosage,
              presentation: data.presentation,
              requiresPrescription: data.requiresPrescription || false,
            },
            create: {
              productId: product.id,
              activeIngredient: data.activeIngredient,
              dosage: data.dosage,
              presentation: data.presentation,
              requiresPrescription: data.requiresPrescription || false,
            },
          });
          processed++;
          break;

        case 'grocery':
        case 'bakery':
          await prisma.groceryProductData.upsert({
            where: { productId: product.id },
            update: {
              expiryTracking: data.expiryTracking ?? true,
              shelfLifeDays: data.shelfLifeDays,
              storageType: data.storageType,
            },
            create: {
              productId: product.id,
              expiryTracking: data.expiryTracking ?? true,
              shelfLifeDays: data.shelfLifeDays,
              storageType: data.storageType,
            },
          });
          processed++;
          break;

        case 'hardware':
          await prisma.hardwareProductData.upsert({
            where: { productId: product.id },
            update: {
              material: data.material,
              dimensions: data.dimensions,
              weight: data.weight,
              allowsCuts: data.allowsCuts || false,
            },
            create: {
              productId: product.id,
              material: data.material,
              dimensions: data.dimensions,
              weight: data.weight,
              allowsCuts: data.allowsCuts || false,
            },
          });
          processed++;
          break;

        case 'beauty':
          await prisma.beautyProductData.upsert({
            where: { productId: product.id },
            update: {
              isService: data.isService || false,
              durationMinutes: data.durationMinutes,
              requiresAppointment: data.requiresAppointment || false,
            },
            create: {
              productId: product.id,
              isService: data.isService || false,
              durationMinutes: data.durationMinutes,
              requiresAppointment: data.requiresAppointment || false,
            },
          });
          processed++;
          break;
      }
    } catch (error) {
      console.warn(`  ⚠️ Error migrando producto ${product.id}: ${error}`);
    }
  }

  return processed;
}

// ============================================
// PHASE 7: POPULATE CATEGORY CLOSURE TABLE
// ============================================

async function populateCategoryClosure(): Promise<number> {
  let processed = 0;

  // Get all categories ordered by depth
  const categories = await prisma.category.findMany({
    orderBy: { depth: 'asc' },
  });

  for (const category of categories) {
    // Self-reference
    try {
      await prisma.categoryClosure.upsert({
        where: {
          ancestorId_descendantId: {
            ancestorId: category.id,
            descendantId: category.id,
          },
        },
        update: { depth: 0 },
        create: {
          ancestorId: category.id,
          descendantId: category.id,
          depth: 0,
        },
      });
      processed++;
    } catch (error) {
      // Ignore duplicates
    }

    // Ancestors
    if (category.parentId) {
      const ancestors = await prisma.categoryClosure.findMany({
        where: { descendantId: category.parentId },
      });

      for (const ancestor of ancestors) {
        try {
          await prisma.categoryClosure.upsert({
            where: {
              ancestorId_descendantId: {
                ancestorId: ancestor.ancestorId,
                descendantId: category.id,
              },
            },
            update: { depth: ancestor.depth + 1 },
            create: {
              ancestorId: ancestor.ancestorId,
              descendantId: category.id,
              depth: ancestor.depth + 1,
            },
          });
          processed++;
        } catch (error) {
          // Ignore duplicates
        }
      }
    }
  }

  return processed;
}

// ============================================
// MAIN MIGRATION FUNCTION
// ============================================

async function main() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║     MIGRACIÓN SCHEMA v2.0 → v2.1                             ║');
  console.log('║     NovaPoint POS System                                     ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');

  const startTime = Date.now();

  try {
    await logPhase('1. Migrar Hourly Sales JSON → Table', migrateHourlySales);
    await logPhase('2. Calcular Category Paths', calculateCategoryPaths);
    await logPhase('3. Migrar Tenant Features', migrateTenantFeatures);
    await logPhase('4. Migrar Sale Payments', migrateSalePayments);
    await logPhase('5. Crear Tenant Settings Faltantes', createMissingTenantSettings);
    await logPhase('6. Migrar Product Specific Data', migrateProductSpecificData);
    await logPhase('7. Poblar Category Closure Table', populateCategoryClosure);

    // Print summary
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                    RESUMEN DE MIGRACIÓN                      ║');
    console.log('╠══════════════════════════════════════════════════════════════╣');

    let totalRecords = 0;
    let totalErrors = 0;

    for (const result of results) {
      const status = result.success ? '✅' : '❌';
      console.log(`║  ${status} ${result.phase.substring(0, 40).padEnd(40)} ${String(result.recordsProcessed).padStart(5)} ║`);
      totalRecords += result.recordsProcessed;
      totalErrors += result.errors.length;
    }

    console.log('╠══════════════════════════════════════════════════════════════╣');
    console.log(`║  Total registros procesados: ${String(totalRecords).padStart(28)} ║`);
    console.log(`║  Total errores: ${String(totalErrors).padStart(42)} ║`);
    console.log(`║  Tiempo total: ${String(((Date.now() - startTime) / 1000).toFixed(2) + 's').padStart(43)} ║`);
    console.log('╚══════════════════════════════════════════════════════════════╝');

    if (totalErrors > 0) {
      console.log('\n⚠️ Migración completada con errores. Revisar logs.');
      process.exit(1);
    } else {
      console.log('\n✅ Migración completada exitosamente.');
    }
  } catch (error) {
    console.error('\n❌ Error fatal en migración:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
