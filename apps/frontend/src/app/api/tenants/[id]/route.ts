import { NextRequest, NextResponse } from 'next/server';

// Shared in-memory storage (imported pattern for Next.js)
let tenants: any[] = [];

// Helper to get/set tenants from a global store
const getTenants = () => {
  if (typeof global !== 'undefined') {
    return (global as any).__tenants || [];
  }
  return tenants;
};

const setTenants = (newTenants: any[]) => {
  if (typeof global !== 'undefined') {
    (global as any).__tenants = newTenants;
  }
  tenants = newTenants;
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = getTenants().find((t: any) => t.id === params.id);
    
    if (!tenant) {
      return NextResponse.json(
        { message: 'Negocio no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(tenant);
  } catch (error) {
    return NextResponse.json(
      { message: 'Error del servidor' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const currentTenants = getTenants();
    const index = currentTenants.findIndex((t: any) => t.id === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { message: 'Negocio no encontrado' },
        { status: 404 }
      );
    }

    currentTenants[index] = {
      ...currentTenants[index],
      ...body,
      updatedAt: new Date(),
    };

    setTenants(currentTenants);

    return NextResponse.json(currentTenants[index]);
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al actualizar negocio' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const currentTenants = getTenants();
    const index = currentTenants.findIndex((t: any) => t.id === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { message: 'Negocio no encontrado' },
        { status: 404 }
      );
    }

    currentTenants.splice(index, 1);
    setTenants(currentTenants);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al eliminar negocio' },
      { status: 500 }
    );
  }
}
