import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const invoice = await prisma.invoice.findFirst({
      where: {
        OR: [
          { id: id },
          { invoiceNumber: id }
        ],
        isDeleted: false
      },
      include: {
        patient: true,
        doctor: true,
        items: true,
        medicines: true,
        payments: true
      }
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found or deleted' }, { status: 404 });
    }

    return NextResponse.json({ invoice });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch invoice', details: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await req.json();
    const { paidAmount, paymentMode, notes, userName = 'System Admin' } = body;

    const existing = await prisma.invoice.findFirst({
      where: {
        OR: [{ id }, { invoiceNumber: id }],
        isDeleted: false
      }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    let updatedPaid = existing.paidAmount;
    if (typeof paidAmount === 'number' && paidAmount > 0) {
      updatedPaid += paidAmount;
      // Record new payment receipt
      await prisma.paymentReceipt.create({
        data: {
          receiptNumber: `RCP-2026-${Date.now().toString().slice(-4)}`,
          invoiceId: existing.id,
          paymentMode: paymentMode || 'CASH',
          amount: paidAmount,
          transactionRef: `Additional Collection / ${userName}`
        }
      });
    }

    const dueAmount = Math.max(0, existing.grandTotal - updatedPaid);
    const paymentStatus = dueAmount === 0 ? 'PAID' : updatedPaid > 0 ? 'PARTIAL' : 'DUE';

    const updatedInvoice = await prisma.invoice.update({
      where: { id: existing.id },
      data: {
        paidAmount: updatedPaid,
        dueAmount,
        paymentStatus,
        clinicalNotes: notes !== undefined ? notes : existing.clinicalNotes
      },
      include: {
        patient: true,
        doctor: true,
        items: true,
        medicines: true,
        payments: true
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'INVOICE_UPDATED',
        entity: 'Invoice',
        entityId: updatedInvoice.invoiceNumber,
        userName,
        details: `Updated invoice ${updatedInvoice.invoiceNumber} (New Paid: ₹${updatedPaid}, Status: ${paymentStatus})`
      }
    });

    return NextResponse.json({ success: true, invoice: updatedInvoice });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update invoice', details: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const existing = await prisma.invoice.findFirst({
      where: {
        OR: [{ id }, { invoiceNumber: id }],
        isDeleted: false
      }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    await prisma.invoice.update({
      where: { id: existing.id },
      data: {
        isDeleted: true,
        paymentStatus: 'CANCELLED'
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'INVOICE_DELETED',
        entity: 'Invoice',
        entityId: existing.invoiceNumber,
        userName: 'Admin User',
        details: `Soft deleted invoice ${existing.invoiceNumber}`
      }
    });

    return NextResponse.json({ success: true, message: `Invoice ${existing.invoiceNumber} successfully deleted` });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete invoice', details: error.message }, { status: 500 });
  }
}
