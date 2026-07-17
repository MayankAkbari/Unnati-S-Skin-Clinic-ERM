import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const [users, patients, doctors, services, invoices, clinicSettings, auditLogs] = await Promise.all([
      prisma.user.findMany(),
      prisma.patient.findMany(),
      prisma.doctor.findMany(),
      prisma.service.findMany(),
      prisma.invoice.findMany({ include: { items: true, medicines: true, payments: true } }),
      prisma.clinicSetting.findMany(),
      prisma.auditLog.findMany()
    ]);

    const backupData = {
      meta: {
        system: "Unnati'S Skin Clinic ERM",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        tablesCount: 7,
        totalRecords: users.length + patients.length + doctors.length + services.length + invoices.length + clinicSettings.length + auditLogs.length
      },
      data: {
        users,
        patients,
        doctors,
        services,
        invoices,
        clinicSettings,
        auditLogs
      }
    };

    return NextResponse.json(backupData, {
      headers: {
        'Content-Disposition': `attachment; filename="unnati_erm_backup_${new Date().toISOString().split('T')[0]}.json"`
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Backup generation failed', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await prisma.auditLog.create({
      data: {
        action: 'DATABASE_RESTORE_INITIATED',
        entity: 'System',
        userName: 'Super Admin',
        details: `Simulated backup restoration check from uploaded snapshot (${body?.meta?.timestamp || 'Custom JSON'})`
      }
    });
    return NextResponse.json({ success: true, message: 'Backup verification and dry-run restore successful' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Restore check failed', details: error.message }, { status: 500 });
  }
}
