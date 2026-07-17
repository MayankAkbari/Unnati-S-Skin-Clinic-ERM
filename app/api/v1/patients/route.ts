import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';

    const where: any = { isDeleted: false };
    if (search.trim()) {
      where.OR = [
        { name: { contains: search } },
        { mobile: { contains: search } },
        { patientId: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const patients = await prisma.patient.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        _count: {
          select: { invoices: { where: { isDeleted: false } } }
        }
      }
    });

    return NextResponse.json({ patients });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch patients', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      age,
      gender = 'Female',
      dob,
      mobile,
      alternateMobile,
      email,
      address,
      city = 'Mumbai',
      state = 'Maharashtra',
      pinCode = '400050',
      bloodGroup = 'O+',
      weight,
      height,
      medicalNotes
    } = body;

    if (!name || !mobile) {
      return NextResponse.json({ error: 'Patient name and mobile number are required' }, { status: 400 });
    }

    // Auto generate Patient ID
    const count = await prisma.patient.count();
    const patientId = `PAT-2026-${String(count + 1).padStart(3, '0')}`;

    let bmi = null;
    if (weight && height && height > 0) {
      const heightInMeters = height / 100;
      bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
    }

    const newPatient = await prisma.patient.create({
      data: {
        patientId,
        name,
        age: parseInt(age || '30', 10),
        gender,
        dob: dob || null,
        mobile,
        alternateMobile: alternateMobile || null,
        email: email || null,
        address: address || null,
        city,
        state,
        pinCode,
        bloodGroup,
        weight: weight ? parseFloat(weight) : null,
        height: height ? parseFloat(height) : null,
        bmi,
        medicalNotes: medicalNotes || null
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'PATIENT_REGISTERED',
        entity: 'Patient',
        entityId: newPatient.patientId,
        userName: 'Reception Desk',
        details: `Registered new patient ${newPatient.name} (${newPatient.patientId})`
      }
    });

    return NextResponse.json({ success: true, patient: newPatient }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create patient', details: error.message }, { status: 500 });
  }
}
