/**
 * Reset Test Database Script
 * 
 * Completely resets the test database and seeds it with realistic restaurant data.
 * Usage: npm run test:db:reset
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function resetDatabase() {
  console.log('🗑️  Resetting test database...');
  
  // Drop all tables and recreate schema
  await prisma.$executeRawUnsafe(`
    DROP SCHEMA IF EXISTS public CASCADE;
    CREATE SCHEMA public;
    GRANT ALL ON SCHEMA public TO novapoint;
    GRANT ALL ON SCHEMA public TO public;
  `);
  
  console.log('✅ Schema reset complete');
}

async function runMigrations() {
  console.log('📦 Running migrations...');
  const { execSync } = require('child_process');
  execSync('npx prisma migrate deploy', { 
    stdio: 'inherit',
    env: { ...process.env }
  });
  console.log('✅ Migrations complete');
}

async function seedRestaurantData() {
  console.log('🌱 Seeding restaurant data...');

  // 1. Create Tenant
  const tenant = await prisma.tenant.create({
    data: {
      id: 'test-tenant-restaurant',
      name: 'Bistro La Esquina',
      subdomain: 'bistro-la-esquina',
      businessType: 'restaurant',
      isActive: true,
      settings: {
        currency: 'MXN',
        timezone: 'America/Mexico_City',
        taxRate: 16,
        defaultTipPercentage: 10,
      },
      features: {
        tables: true,
        kitchen: true,
        split_bill: true,
        tips: true,
        reservations: true,
      },
    },
  });
  console.log(`  ✓ Tenant: ${tenant.name}`);

  // 2. Create Users (TenantUser)
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.tenantUser.create({
    data: {
      tenantId: tenant.id,
      email: 'admin@bistro.test',
      username: 'admin',
      password: hashedPassword,
      fullName: 'Administrador',
      defaultRole: 'owner',
      isActive: true,
    },
  });

  const waiter = await prisma.tenantUser.create({
    data: {
      tenantId: tenant.id,
      email: 'mesero@bistro.test',
      username: 'mesero1',
      password: hashedPassword,
      fullName: 'Carlos Méndez',
      defaultRole: 'waiter',
      isActive: true,
    },
  });

  const kitchen = await prisma.tenantUser.create({
    data: {
      tenantId: tenant.id,
      email: 'cocina@bistro.test',
      username: 'cocina1',
      password: hashedPassword,
      fullName: 'Ana López',
      defaultRole: 'inventory',
      isActive: true,
    },
  });
  console.log(`  ✓ Users: admin, mesero1, cocina1`);

  // 3. Create Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        tenantId: tenant.id,
        name: 'Entradas',
        description: 'Platillos para comenzar',
        color: '#22c55e',
        icon: '🥗',
        sortOrder: 1,
      },
    }),
    prisma.category.create({
      data: {
        tenantId: tenant.id,
        name: 'Platos Fuertes',
        description: 'Platillos principales',
        color: '#ef4444',
        icon: '🍖',
        sortOrder: 2,
      },
    }),
    prisma.category.create({
      data: {
        tenantId: tenant.id,
        name: 'Bebidas',
        description: 'Bebidas frías y calientes',
        color: '#3b82f6',
        icon: '🍺',
        sortOrder: 3,
      },
    }),
    prisma.category.create({
      data: {
        tenantId: tenant.id,
        name: 'Postres',
        description: 'Dulces y postres',
        color: '#ec4899',
        icon: '🍰',
        sortOrder: 4,
      },
    }),
  ]);
  console.log(`  ✓ Categories: ${categories.length}`);

  // 4. Create Products (Menu Items)
  const products = await Promise.all([
    // Entradas
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[0].id,
        name: 'Guacamole con Totopos',
        description: 'Guacamole fresco con totopos de maíz',
        sku: 'ENT-001',
        barcode: '7501234567890',
        price: 95.00,
        cost: 35.00,
        stock: 100,
        minStock: 10,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[0].id,
        name: 'Quesadillas de Flor de Calabaza',
        description: '3 quesadillas con queso Oaxaca',
        sku: 'ENT-002',
        price: 120.00,
        cost: 45.00,
        stock: 100,
        minStock: 10,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[0].id,
        name: 'Sopa Azteca',
        description: 'Sopa de tortilla con aguacate y crema',
        sku: 'ENT-003',
        price: 85.00,
        cost: 30.00,
        stock: 100,
        minStock: 10,
        isActive: true,
      },
    }),
    // Platos Fuertes
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[1].id,
        name: 'Filete Mignon',
        description: 'Filete de res 300g con guarnición',
        sku: 'PLT-001',
        price: 380.00,
        cost: 180.00,
        stock: 50,
        minStock: 5,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[1].id,
        name: 'Pescado a la Parrilla',
        description: 'Filete de robalo con vegetales',
        sku: 'PLT-002',
        price: 290.00,
        cost: 120.00,
        stock: 30,
        minStock: 5,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[1].id,
        name: 'Tacos al Pastor',
        description: '4 tacos de pastor con piña',
        sku: 'PLT-003',
        price: 145.00,
        cost: 55.00,
        stock: 100,
        minStock: 10,
        isActive: true,
      },
    }),
    // Bebidas
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[2].id,
        name: 'Agua Fresca del Día',
        description: 'Vaso de agua fresca',
        sku: 'BEB-001',
        price: 35.00,
        cost: 8.00,
        stock: 200,
        minStock: 20,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[2].id,
        name: 'Cerveza Artesanal',
        description: 'Cerveza artesanal local 355ml',
        sku: 'BEB-002',
        price: 75.00,
        cost: 35.00,
        stock: 100,
        minStock: 20,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[2].id,
        name: 'Vino Tinto Copa',
        description: 'Copa de vino tinto de la casa',
        sku: 'BEB-003',
        price: 95.00,
        cost: 40.00,
        stock: 50,
        minStock: 10,
        isActive: true,
      },
    }),
    // Postres
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[3].id,
        name: 'Flan Napolitano',
        description: 'Flan casero con caramelo',
        sku: 'POS-001',
        price: 65.00,
        cost: 20.00,
        stock: 30,
        minStock: 5,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categories[3].id,
        name: 'Churros con Chocolate',
        description: '6 churros con salsa de chocolate',
        sku: 'POS-002',
        price: 85.00,
        cost: 25.00,
        stock: 50,
        minStock: 10,
        isActive: true,
      },
    }),
  ]);
  console.log(`  ✓ Products: ${products.length}`);

  // 5. Create Restaurant Tables
  const tables = await Promise.all([
    // Sala Principal
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: '1',
        capacity: 4,
        area: 'Sala Principal',
        status: 'available',
        shape: 'square',
        position: { x: 100, y: 100 },
      },
    }),
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: '2',
        capacity: 4,
        area: 'Sala Principal',
        status: 'available',
        shape: 'square',
        position: { x: 200, y: 100 },
      },
    }),
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: '3',
        capacity: 6,
        area: 'Sala Principal',
        status: 'available',
        shape: 'rectangle',
        position: { x: 300, y: 100 },
      },
    }),
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: '4',
        capacity: 2,
        area: 'Sala Principal',
        status: 'available',
        shape: 'round',
        position: { x: 100, y: 200 },
      },
    }),
    // Terraza
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: 'T1',
        capacity: 4,
        area: 'Terraza',
        status: 'available',
        shape: 'round',
        position: { x: 100, y: 300 },
      },
    }),
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: 'T2',
        capacity: 2,
        area: 'Terraza',
        status: 'available',
        shape: 'round',
        position: { x: 200, y: 300 },
      },
    }),
    // Bar
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: 'B1',
        capacity: 1,
        area: 'Barra',
        status: 'available',
        shape: 'rectangle',
        position: { x: 400, y: 100 },
      },
    }),
    prisma.restaurantTable.create({
      data: {
        tenantId: tenant.id,
        tableNumber: 'B2',
        capacity: 1,
        area: 'Barra',
        status: 'available',
        shape: 'rectangle',
        position: { x: 400, y: 150 },
      },
    }),
  ]);
  console.log(`  ✓ Tables: ${tables.length}`);

  console.log('\n✅ Seed complete!');
  console.log('\n📋 Test Credentials:');
  console.log('   Admin:  admin@bistro.test / password123');
  console.log('   Mesero: mesero@bistro.test / password123');
  console.log('   Cocina: cocina@bistro.test / password123');
  console.log(`\n   Tenant ID: ${tenant.id}`);
}

async function main() {
  try {
    console.log('🚀 Starting test database reset...\n');
    
    await resetDatabase();
    await runMigrations();
    await seedRestaurantData();
    
    console.log('\n🎉 Test database ready!');
    console.log('   Run: npm run dev:test to start backend against test DB');
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
