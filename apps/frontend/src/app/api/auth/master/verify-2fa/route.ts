import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tempToken, code } = body;

    // Validate code format (6 digits)
    if (!code || code.length !== 6 || !/^\d+$/.test(code)) {
      return NextResponse.json(
        { message: 'Código inválido. Debe ser 6 dígitos.' },
        { status: 400 }
      );
    }

    // In development, accept any valid 6-digit code
    const userId = tempToken?.replace('temp-', '');

    return NextResponse.json({
      user: {
        id: userId,
        email: 'admin@novapoint.com',
        fullName: 'Administrador',
        role: 'admin',
        twoFactorEnabled: true,
      },
      token: `token-${userId}-${Date.now()}`,
      tenants: [],
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Error del servidor' },
      { status: 500 }
    );
  }
}
