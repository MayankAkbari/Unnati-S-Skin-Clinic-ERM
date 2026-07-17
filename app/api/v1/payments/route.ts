import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const payments = await prisma.paymentReceipt.findMany({
      orderBy: { paidAt: 'desc' },
      take: 100,
      include: {
        invoice: {
          select: {
            invoiceNumber: true,
            grandTotal: true,
            dueAmount: true,
            paymentStatus: true,
            patient: { select: { name: true, mobile: true } }
          }
        }
      }
    });

    return NextResponse.json({ payments });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch payments', details: error.message }, { status: 500 });
  }
}
