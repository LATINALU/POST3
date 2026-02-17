import { NextRequest, NextResponse } from 'next/server';

// Generate unique seed ID (6 chars alphanumeric)
function generateSeedId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding confusing chars (0,O,1,I)
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// In-memory storage for development (resets on server restart)
// Use global to persist across hot reloads
const getStorage = () => {
  if (typeof global !== 'undefined') {
    if (!(global as any).__tenants) (global as any).__tenants = [];
    if (!(global as any).__tenantUsers) (global as any).__tenantUsers = {};
    return {
      tenants: (global as any).__tenants as any[],
      tenantUsers: (global as any).__tenantUsers as Record<string, any[]>,
    };
  }
  return { tenants: [], tenantUsers: {} };
};

export async function GET(request: NextRequest) {
  try {
    const { tenants } = getStorage();
    return NextResponse.json(tenants);
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al cargar negocios' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { owner, ...tenantData } = body;
    const { tenants, tenantUsers } = getStorage();
    
    // Generate unique seed ID
    let seedId = generateSeedId();
    while (tenants.some((t: any) => t.seedId === seedId)) {
      seedId = generateSeedId();
    }
    
    const tenantId = `tenant-${Date.now()}`;
    
    const newTenant = {
      id: tenantId,
      seedId,
      ...tenantData,
      isActive: true,
      activeUsers: owner ? 1 : 0,
      lastAccess: new Date(),
      createdAt: new Date(),
    };

    tenants.push(newTenant);
    
    // Create main branch automatically
    if (!(global as any).__tenantBranches) (global as any).__tenantBranches = {};
    const tenantBranches = (global as any).__tenantBranches as Record<string, any[]>;
    
    tenantBranches[tenantId] = [{
      id: `branch-${Date.now()}`,
      tenantId,
      code: 'SUC001',
      name: 'Sucursal Principal',
      address: tenantData.address || null,
      phone: tenantData.phone || null,
      isMain: true,
      isActive: true,
      createdAt: new Date(),
    }];
    
    // Create owner user if provided
    if (owner) {
      const ownerUser = {
        id: `user-${Date.now()}`,
        tenantId,
        username: owner.username,
        password: owner.password, // In production: hash this!
        fullName: owner.fullName,
        email: owner.email || null,
        defaultRole: 'owner',
        requiresPin: false,
        roles: [{ id: 'role-owner', name: 'Dueño', permissions: ['*'] }],
        permissions: ['*'], // Owner has all permissions
        isActive: true,
        createdAt: new Date(),
      };
      
      if (!tenantUsers[tenantId]) {
        tenantUsers[tenantId] = [];
      }
      tenantUsers[tenantId].push(ownerUser);
    }

    return NextResponse.json(newTenant, { status: 201 });
  } catch (error) {
    console.error('Error creating tenant:', error);
    return NextResponse.json(
      { message: 'Error al crear negocio' },
      { status: 500 }
    );
  }
}
