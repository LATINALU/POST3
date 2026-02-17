import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { userId, pin } = body;

    // In development, accept any login
    // In production, this would verify against the database

    return NextResponse.json({
      user: {
        id: userId,
        username: 'user',
        fullName: 'Usuario',
        defaultRole: 'cashier',
        requiresPin: false,
        roles: [],
        permissions: ['sales:create', 'sales:view'],
      },
      token: `tenant-token-${userId}-${Date.now()}`,
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Error de autenticación' },
      { status: 500 }
    );
  }
}
