import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@novapoint.com' },
    update: {},
    create: {
      email: 'admin@novapoint.com',
      password: adminPassword,
      name: 'Administrador',
      role: 'admin',
      businessType: 'grocery',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create cashier user
  const cashierPassword = await bcrypt.hash('cajero123', 10);
  const cashier = await prisma.user.upsert({
    where: { email: 'cajero@novapoint.com' },
    update: {},
    create: {
      email: 'cajero@novapoint.com',
      password: cashierPassword,
      name: 'Juan Pérez',
      role: 'cashier',
      businessType: 'grocery',
    },
  });
  console.log('✅ Cashier user created:', cashier.email);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'cat-bebidas' },
      update: {},
      create: {
        id: 'cat-bebidas',
        name: 'Bebidas',
        businessType: 'grocery',
        color: '#3B82F6',
        icon: '🥤',
      },
    }),
    prisma.category.upsert({
      where: { id: 'cat-snacks' },
      update: {},
      create: {
        id: 'cat-snacks',
        name: 'Snacks',
        businessType: 'grocery',
        color: '#F59E0B',
        icon: '🍿',
      },
    }),
    prisma.category.upsert({
      where: { id: 'cat-lacteos' },
      update: {},
      create: {
        id: 'cat-lacteos',
        name: 'Lácteos',
        businessType: 'grocery',
        color: '#10B981',
        icon: '🥛',
      },
    }),
    prisma.category.upsert({
      where: { id: 'cat-limpieza' },
      update: {},
      create: {
        id: 'cat-limpieza',
        name: 'Limpieza',
        businessType: 'grocery',
        color: '#8B5CF6',
        icon: '🧹',
      },
    }),
    prisma.category.upsert({
      where: { id: 'cat-abarrotes' },
      update: {},
      create: {
        id: 'cat-abarrotes',
        name: 'Abarrotes',
        businessType: 'grocery',
        color: '#EF4444',
        icon: '🛒',
      },
    }),
  ]);
  console.log('✅ Categories created:', categories.length);

  // Create products
  const products = await Promise.all([
    prisma.product.upsert({
      where: { sku: 'BEB-001' },
      update: {},
      create: {
        sku: 'BEB-001',
        barcode: '7501055300846',
        name: 'Coca-Cola 600ml',
        price: 18.00,
        cost: 12.00,
        stock: 48,
        minStock: 12,
        categoryId: 'cat-bebidas',
        businessType: 'grocery',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'BEB-002' },
      update: {},
      create: {
        sku: 'BEB-002',
        barcode: '7501055300847',
        name: 'Pepsi 600ml',
        price: 17.00,
        cost: 11.00,
        stock: 36,
        minStock: 12,
        categoryId: 'cat-bebidas',
        businessType: 'grocery',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'SNK-001' },
      update: {},
      create: {
        sku: 'SNK-001',
        barcode: '7501000611393',
        name: 'Sabritas Original 45g',
        price: 22.00,
        cost: 15.00,
        stock: 24,
        minStock: 10,
        categoryId: 'cat-snacks',
        businessType: 'grocery',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'LAC-001' },
      update: {},
      create: {
        sku: 'LAC-001',
        barcode: '7501055363421',
        name: 'Leche Lala 1L',
        price: 28.00,
        cost: 22.00,
        stock: 5,
        minStock: 10,
        categoryId: 'cat-lacteos',
        businessType: 'grocery',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'LIM-001' },
      update: {},
      create: {
        sku: 'LIM-001',
        barcode: '7501035910225',
        name: 'Fabuloso Lavanda 1L',
        price: 35.00,
        cost: 25.00,
        stock: 15,
        minStock: 5,
        categoryId: 'cat-limpieza',
        businessType: 'grocery',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'ABR-001' },
      update: {},
      create: {
        sku: 'ABR-001',
        barcode: '7501000108930',
        name: 'Arroz La Merced 1kg',
        price: 32.00,
        cost: 24.00,
        stock: 20,
        minStock: 8,
        categoryId: 'cat-abarrotes',
        businessType: 'grocery',
      },
    }),
  ]);
  console.log('✅ Products created:', products.length);

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
