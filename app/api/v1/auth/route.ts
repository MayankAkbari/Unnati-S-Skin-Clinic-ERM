import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Simulated JWT secret token generator & validator for Enterprise RBAC
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, password, otp } = body;

    if (action === 'login') {
      if (!email || !password) {
        return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
      }

      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user || !user.isActive || user.isDeleted) {
        return NextResponse.json({ error: 'Invalid credentials or inactive user account' }, { status: 401 });
      }

      // Record audit log
      await prisma.auditLog.create({
        data: {
          action: 'USER_LOGIN_SUCCESS',
          entity: 'User',
          entityId: user.id,
          userId: user.id,
          userName: user.name,
          details: `User logged in from web portal (Role: ${user.role})`,
          ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1'
        }
      });

      // Return simulated JWT token and user details
      const token = `jwt_enterprise_token_${user.id}_${Date.now()}`;
      return NextResponse.json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone
        }
      });
    }

    if (action === 'otp_verify') {
      if (otp !== '123456') {
        return NextResponse.json({ error: 'Invalid Two-Factor Verification OTP' }, { status: 400 });
      }
      return NextResponse.json({ success: true, message: '2FA verification successful' });
    }

    return NextResponse.json({ error: 'Invalid auth action specified' }, { status: 400 });
  } catch (error: any) {
    console.error('Auth API Error:', error);
    return NextResponse.json({ error: 'Authentication service failed', details: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    // Return mock active user if no token header or return super admin by default for seamless preview
    const users = await prisma.user.findMany({
      where: { isDeleted: false, isActive: true },
      select: { id: true, name: true, email: true, role: true, phone: true }
    });
    return NextResponse.json({ users, currentUser: users[0] || null });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch users', details: error.message }, { status: 500 });
  }
}
