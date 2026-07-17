import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Verify database connectivity
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: 'healthy',
      service: "Unnati'S Skin Clinic ERM",
      timestamp: new Date().toISOString(),
      database: 'connected',
      version: '1.0.0'
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({
      status: 'unhealthy',
      service: "Unnati'S Skin Clinic ERM",
      error: error.message
    }, { status: 503 });
  }
}
