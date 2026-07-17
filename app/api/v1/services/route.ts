import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || 'all';

    const where: any = { isDeleted: false, isActive: true };
    if (category && category !== 'all') {
      where.category = category;
    }

    const services = await prisma.service.findMany({
      where,
      orderBy: { name: 'asc' }
    });

    return NextResponse.json({ services });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch services', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, category = 'Procedure', unitPrice, gstPercentage = 18.0, description } = body;

    if (!name || unitPrice === undefined) {
      return NextResponse.json({ error: 'Service name and unit price are required' }, { status: 400 });
    }

    const count = await prisma.service.count();
    const code = `SRV-${category.toUpperCase().slice(0, 4)}-${101 + count}`;

    const service = await prisma.service.create({
      data: {
        name,
        code,
        category,
        unitPrice: parseFloat(unitPrice),
        gstPercentage: parseFloat(gstPercentage),
        description: description || null
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'SERVICE_ADDED',
        entity: 'Service',
        entityId: service.code,
        userName: 'Admin Desk',
        details: `Added new service ${service.name} (${service.category}: ₹${service.unitPrice})`
      }
    });

    return NextResponse.json({ success: true, service }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to add service', details: error.message }, { status: 500 });
  }
}
