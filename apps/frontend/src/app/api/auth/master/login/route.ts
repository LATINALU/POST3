import { NextRequest, NextResponse } from 'next/server';

// Development credentials - ONLY for local testing
const DEV_USERS = [
  {
    id: 'master-1',
    email: 'superadmin@novapoint.com',
    password: 'super123',
    fullName: 'Super Administrador',
    role: 'superadmin' as const,
    twoFactorEnabled: false,
  },
  {
    id: 'master-2',
    email: 'admin@novapoint.com',
    password: 'admin123',
    fullName: 'Administrador General',
    role: 'admin' as const,
    twoFactorEnabled: false,
  },
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Find user
    const user = DEV_USERS.find(u => u.email === email && u.password === password);

    if (!user) {
      return NextResponse.json(
        { message: 'Credenciales incorrectas' },
        { status: 401 }
      );
    }

    // Check 2FA
    if (user.twoFactorEnabled) {
      return NextResponse.json({
        requires2FA: true,
        token: `temp-${user.id}`,
        tenants: [],
      });
    }

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      user: userWithoutPassword,
      token: `token-${user.id}-${Date.now()}`,
      tenants: [], // Empty - will be loaded separately
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Error del servidor' },
      { status: 500 }
    );
  }
}
