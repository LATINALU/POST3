import { NextRequest, NextResponse } from 'next/server';

// Use global storage (shared with tenants route)
const getStorage = () => {
  if (typeof global !== 'undefined') {
    if (!(global as any).__tenantBranches) (global as any).__tenantBranches = {};
    return (global as any).__tenantBranches as Record<string, any[]>;
  }
  return {};
};

// Generate branch code (SUC001, SUC002, etc.)
function generateBranchCode(existingBranches: any[]): string {
  const count = existingBranches.length + 1;
  return `SUC${count.toString().padStart(3, '0')}`;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantBranches = getStorage();
    const branches = tenantBranches[params.id] || [];
    return NextResponse.json(branches);
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al cargar sucursales' },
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
    const tenantBranches = getStorage();
    
    if (!tenantBranches[params.id]) {
      tenantBranches[params.id] = [];
    }

    const existingBranches = tenantBranches[params.id];
    
    // Check if name already exists
    if (existingBranches.some((b: any) => b.name.toLowerCase() === body.name?.toLowerCase())) {
      return NextResponse.json(
        { message: 'Ya existe una sucursal con ese nombre' },
        { status: 400 }
      );
    }

    const isFirstBranch = existingBranches.length === 0;

    const newBranch = {
      id: `branch-${Date.now()}`,
      tenantId: params.id,
      code: generateBranchCode(existingBranches),
      name: body.name,
      address: body.address || null,
      phone: body.phone || null,
      isMain: body.isMain || isFirstBranch, // First branch is main by default
      isActive: true,
      createdAt: new Date(),
    };

    // If this is set as main, unset other main branches
    if (newBranch.isMain) {
      existingBranches.forEach((b: any) => {
        b.isMain = false;
      });
    }

    tenantBranches[params.id].push(newBranch);

    return NextResponse.json(newBranch, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al crear sucursal' },
      { status: 500 }
    );
  }
}
