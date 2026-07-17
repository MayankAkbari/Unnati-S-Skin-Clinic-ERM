import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const reportType = searchParams.get('type') || 'revenue'; // revenue, collection, pending, doctor, service, gst
    const filterPeriod = searchParams.get('period') || 'monthly'; // daily, weekly, monthly, yearly, custom
    const startDate = searchParams.get('startDate') || '';
    const endDate = searchParams.get('endDate') || '';

    const where: any = { isDeleted: false };
    if (startDate && endDate) {
      where.invoiceDate = { gte: startDate, lte: endDate };
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        patient: true,
        doctor: true,
        items: true,
        payments: true
      },
      orderBy: { invoiceDate: 'desc' }
    });

    let reportData: any[] = [];
    let summaryTotal = 0;

    if (reportType === 'revenue') {
      reportData = invoices.map(inv => {
        summaryTotal += inv.grandTotal;
        return {
          InvoiceNo: inv.invoiceNumber,
          Date: inv.invoiceDate,
          Patient: inv.patient?.name || 'N/A',
          Doctor: inv.doctor?.name || 'N/A',
          Subtotal: inv.consultationCharges + inv.procedureCharges + inv.medicineCharges,
          Discount: inv.totalDiscount,
          GST: inv.totalGst,
          GrandTotal: inv.grandTotal,
          Paid: inv.paidAmount,
          Status: inv.paymentStatus
        };
      });
    } else if (reportType === 'collection') {
      const allPayments = await prisma.paymentReceipt.findMany({
        orderBy: { paidAt: 'desc' },
        include: { invoice: { select: { invoiceNumber: true, patient: { select: { name: true } } } } }
      });
      reportData = allPayments.map(p => {
        summaryTotal += p.amount;
        return {
          ReceiptNo: p.receiptNumber,
          InvoiceNo: p.invoice?.invoiceNumber || 'N/A',
          Patient: p.invoice?.patient?.name || 'N/A',
          Mode: p.paymentMode,
          Amount: p.amount,
          Date: p.paidAt.toISOString().split('T')[0],
          Reference: p.transactionRef || 'N/A'
        };
      });
    } else if (reportType === 'pending') {
      const pendingInvoices = invoices.filter(inv => inv.dueAmount > 0);
      reportData = pendingInvoices.map(inv => {
        summaryTotal += inv.dueAmount;
        return {
          InvoiceNo: inv.invoiceNumber,
          Date: inv.invoiceDate,
          Patient: inv.patient?.name || 'N/A',
          Mobile: inv.patient?.mobile || 'N/A',
          Doctor: inv.doctor?.name || 'N/A',
          GrandTotal: inv.grandTotal,
          PaidAmount: inv.paidAmount,
          DueBalance: inv.dueAmount
        };
      });
    } else if (reportType === 'gst') {
      reportData = invoices.map(inv => {
        summaryTotal += inv.totalGst;
        return {
          InvoiceNo: inv.invoiceNumber,
          Date: inv.invoiceDate,
          Patient: inv.patient?.name || 'N/A',
          TaxableValue: Math.round(inv.grandTotal - inv.totalGst),
          GSTRate: '18%',
          CGST_9Percent: Math.round(inv.totalGst / 2),
          SGST_9Percent: Math.round(inv.totalGst / 2),
          TotalGST: inv.totalGst,
          GrandTotal: inv.grandTotal
        };
      });
    } else {
      reportData = invoices.map(inv => ({
        InvoiceNo: inv.invoiceNumber,
        Date: inv.invoiceDate,
        Patient: inv.patient?.name,
        Doctor: inv.doctor?.name,
        Amount: inv.grandTotal
      }));
    }

    return NextResponse.json({
      reportType,
      filterPeriod,
      recordCount: reportData.length,
      summaryTotal: Math.round(summaryTotal),
      data: reportData
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to generate report data', details: error.message }, { status: 500 });
  }
}
