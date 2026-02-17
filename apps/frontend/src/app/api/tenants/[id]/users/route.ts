import { NextRequest, NextResponse } from 'next/server';

// Use global storage (shared with tenants route)
const getStorage = () => {
  if (typeof global !== 'undefined') {
    if (!(global as any).__tenantUsers) (global as any).__tenantUsers = {};
    return (global as any).__tenantUsers as Record<string, any[]>;
  }
  return {};
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantUsers = getStorage();
    const users = tenantUsers[params.id] || [];
    // Don't return passwords
    const safeUsers = users.map(({ password, ...user }) => user);
    return NextResponse.json(safeUsers);
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al cargar usuarios' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const tenantUsers = getStorage();
    
    if (!tenantUsers[params.id]) {
      tenantUsers[params.id] = [];
    }

    // Check if username already exists in this tenant
    if (tenantUsers[params.id].some((u: any) => u.username === body.username)) {
      return NextResponse.json(
        { message: 'El nombre de usuario ya existe' },
        { status: 400 }
      );
    }

    // Permisos por rol
    const rolePermissions: Record<string, string[]> = {
      owner: ['*'],
      manager: ['sales:*', 'inventory:*', 'customers:*', 'reports:*', 'users:view'],
      supervisor: ['sales:*', 'inventory:view', 'customers:*', 'reports:view'],
      cashier: ['sales:create', 'sales:view', 'customers:view'],
      inventory: ['inventory:*', 'reports:view'],
      waiter: ['sales:create', 'sales:view'],
    };

    const newUser = {
      id: `user-${Date.now()}`,
      tenantId: params.id,
      username: body.username,
      password: body.password, // In production: hash this!
      fullName: body.fullName,
      email: body.email || null,
      phone: body.phone || null,
      defaultRole: body.role || 'cashier',
      requiresPin: body.requiresPin || false,
      pin: body.pin || null, // In production: hash this!
      roles: [{
        id: `role-${body.role || 'cashier'}`,
        name: body.role || 'cashier',
        permissions: rolePermissions[body.role] || rolePermissions.cashier,
      }],
      permissions: rolePermissions[body.role] || rolePermissions.cashier,
      isActive: true,
      createdAt: new Date(),
    };

    tenantUsers[params.id].push(newUser);

    // Return user without password
    const { password, ...safeUser } = newUser;
    return NextResponse.json(safeUser, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al crear usuario' },
      { status: 500 }
    );
  }
}
