import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const doctorId = searchParams.get('doctorId') || 'all';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {
      isDeleted: false,
    };

    if (status && status !== 'all') {
      where.paymentStatus = status.toUpperCase();
    }

    if (doctorId && doctorId !== 'all') {
      where.doctorId = doctorId;
    }

    if (dateFrom && dateTo) {
      where.invoiceDate = {
        gte: dateFrom,
        lte: dateTo,
      };
    } else if (dateFrom) {
      where.invoiceDate = { gte: dateFrom };
    } else if (dateTo) {
      where.invoiceDate = { lte: dateTo };
    }

    if (search.trim()) {
      where.OR = [
        { invoiceNumber: { contains: search } },
        { patient: { name: { contains: search } } },
        { patient: { mobile: { contains: search } } },
        { patient: { patientId: { contains: search } } },
      ];
    }

    const [totalCount, invoices] = await Promise.all([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({
        where,
        include: {
          patient: true,
          doctor: true,
          items: true,
          medicines: true,
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      invoices,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error: any) {
    console.error('Fetch Invoices Error:', error);
    return NextResponse.json({ error: 'Failed to fetch invoices', details: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      patientId,
      doctorId,
      department,
      consultationType,
      chiefComplaint,
      diagnosis,
      clinicalNotes,
      allergyNotes,
      followUpDate,
      items = [],
      medicines = [],
      paymentMode = 'CASH',
      paidAmount = 0,
      userName = 'System Web',
      userId
    } = body;

    if (!patientId || !doctorId) {
      return NextResponse.json({ error: 'Patient and Doctor selection are required' }, { status: 400 });
    }

    // Auto generate unique invoice number
    const count = await prisma.invoice.count();
    const invoiceNumber = `INV-2026-${1000 + count + 1}`;
    const now = new Date();
    const invoiceDate = now.toISOString().split('T')[0];
    const invoiceTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Calculate item totals
    let consultationCharges = 0;
    let procedureCharges = 0;
    let medicineCharges = 0;
    let totalGst = 0;
    let totalDiscount = 0;
    let subtotal = 0;

    const formattedItems = items.map((item: any) => {
      const qty = item.quantity || 1;
      const price = parseFloat(item.unitPrice || 0);
      const disc = parseFloat(item.discount || 0);
      const gstRate = parseFloat(item.gst || 0);

      const baseTotal = qty * price;
      const afterDiscount = Math.max(0, baseTotal - disc);
      const gstVal = (afterDiscount * gstRate) / 100;
      const finalTotal = afterDiscount + gstVal;

      totalDiscount += disc;
      totalGst += gstVal;
      subtotal += afterDiscount;

      if (item.serviceName?.toLowerCase().includes('consultation')) {
        consultationCharges += afterDiscount;
      } else {
        procedureCharges += afterDiscount;
      }

      return {
        serviceId: item.serviceId || null,
        serviceName: item.serviceName || 'Dermatology Service',
        quantity: qty,
        unitPrice: price,
        discount: disc,
        gst: gstRate,
        total: finalTotal,
      };
    });

    const grandTotal = Math.round(subtotal + totalGst + medicineCharges);
    const actualPaid = parseFloat(paidAmount || 0);
    const dueAmount = Math.max(0, grandTotal - actualPaid);
    const paymentStatus = dueAmount === 0 ? 'PAID' : actualPaid > 0 ? 'PARTIAL' : 'DUE';

    // Create Invoice with items, medicines, and initial payment receipt
    const newInvoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        invoiceDate,
        invoiceTime,
        patientId,
        doctorId,
        department: department || 'Dermatology & Aesthetics',
        consultationType: consultationType || 'General Consultation',
        chiefComplaint: chiefComplaint || null,
        diagnosis: diagnosis || null,
        clinicalNotes: clinicalNotes || null,
        allergyNotes: allergyNotes || null,
        followUpDate: followUpDate || null,
        consultationCharges,
        procedureCharges,
        medicineCharges,
        totalGst,
        totalDiscount,
        grandTotal,
        paidAmount: actualPaid,
        dueAmount,
        paymentStatus,
        items: {
          create: formattedItems
        },
        medicines: {
          create: medicines.map((m: any) => ({
            medicineName: m.medicineName || 'Prescription Drug',
            dosage: m.dosage || '1 unit',
            frequency: m.frequency || '1-0-1 after food',
            duration: m.duration || '5 days',
            notes: m.notes || null
          }))
        },
        payments: actualPaid > 0 ? {
          create: [
            {
              receiptNumber: `RCP-2026-${Date.now().toString().slice(-4)}`,
              paymentMode: paymentMode || 'CASH',
              amount: actualPaid,
              transactionRef: `Web Billing / ${paymentMode}`
            }
          ]
        } : undefined
      },
      include: {
        patient: true,
        doctor: true,
        items: true,
        medicines: true,
        payments: true
      }
    });

    // Write audit log
    await prisma.auditLog.create({
      data: {
        action: 'INVOICE_CREATED',
        entity: 'Invoice',
        entityId: newInvoice.invoiceNumber,
        userId: userId || null,
        userName: userName,
        details: `Generated OPD invoice ${newInvoice.invoiceNumber} for patient ${newInvoice.patient?.name} (Total: ₹${grandTotal}, Paid: ₹${actualPaid})`,
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1'
      }
    });

    return NextResponse.json({ success: true, invoice: newInvoice }, { status: 201 });
  } catch (error: any) {
    console.error('Create Invoice Error:', error);
    return NextResponse.json({ error: 'Failed to create invoice', details: error.message }, { status: 500 });
  }
}
