import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { isDeleted: false, isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { invoices: { where: { isDeleted: false } } }
        }
      }
    });

    return NextResponse.json({ doctors });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch doctors', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, department = 'Dermatology & Aesthetics', qualification, registrationNo, email, mobile, consultationFee = 1000, commissionPercentage = 15 } = body;

    if (!name || !qualification) {
      return NextResponse.json({ error: 'Doctor name and qualification are required' }, { status: 400 });
    }

    const doctor = await prisma.doctor.create({
      data: {
        name,
        department,
        qualification,
        registrationNo: registrationNo || null,
        email: email || null,
        mobile: mobile || null,
        consultationFee: parseFloat(consultationFee),
        commissionPercentage: parseFloat(commissionPercentage)
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'DOCTOR_ADDED',
        entity: 'Doctor',
        entityId: doctor.id,
        userName: 'Admin Desk',
        details: `Added new doctor ${doctor.name} (${doctor.department})`
      }
    });

    return NextResponse.json({ success: true, doctor }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to add doctor', details: error.message }, { status: 500 });
  }
}
