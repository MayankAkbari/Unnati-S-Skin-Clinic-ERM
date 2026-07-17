import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const timeframe = searchParams.get('timeframe') || 'monthly'; // daily, weekly, monthly, yearly

    // Fetch all active invoices and payments
    const [invoices, payments, patientsCount, doctors, services] = await Promise.all([
      prisma.invoice.findMany({
        where: { isDeleted: false },
        include: { doctor: true, items: true }
      }),
      prisma.paymentReceipt.findMany({
        include: { invoice: { select: { isDeleted: true } } }
      }),
      prisma.patient.count({ where: { isDeleted: false } }),
      prisma.doctor.findMany({ where: { isDeleted: false } }),
      prisma.service.findMany({ where: { isDeleted: false } })
    ]);

    const activePayments = payments.filter(p => !p.invoice?.isDeleted);

    // Summary KPIs
    const totalRevenue = invoices.reduce((acc, inv) => acc + inv.grandTotal, 0);
    const totalCollections = activePayments.reduce((acc, p) => acc + p.amount, 0);
    const totalOutstanding = invoices.reduce((acc, inv) => acc + inv.dueAmount, 0);
    const invoiceCount = invoices.length;

    // Payment Methods Breakdown for Pie/Bar Chart
    const paymentMethodsMap: { [key: string]: number } = {};
    activePayments.forEach(p => {
      paymentMethodsMap[p.paymentMode] = (paymentMethodsMap[p.paymentMode] || 0) + p.amount;
    });
    const paymentMethodsChart = Object.keys(paymentMethodsMap).map(mode => ({
      name: mode,
      amount: Math.round(paymentMethodsMap[mode])
    }));

    // Doctor Performance (Revenue & Commission)
    const doctorPerformanceMap: { [id: string]: { name: string; invoices: number; revenue: number; commission: number } } = {};
    doctors.forEach(d => {
      doctorPerformanceMap[d.id] = { name: d.name, invoices: 0, revenue: 0, commission: 0 };
    });
    invoices.forEach(inv => {
      if (doctorPerformanceMap[inv.doctorId]) {
        doctorPerformanceMap[inv.doctorId].invoices += 1;
        doctorPerformanceMap[inv.doctorId].revenue += inv.grandTotal;
        const commRate = inv.doctor?.commissionPercentage || 15;
        doctorPerformanceMap[inv.doctorId].commission += (inv.procedureCharges * commRate) / 100;
      }
    });
    const doctorPerformanceChart = Object.values(doctorPerformanceMap).map(d => ({
      name: d.name.replace('Dr. ', ''),
      invoices: d.invoices,
      revenue: Math.round(d.revenue),
      commission: Math.round(d.commission)
    }));

    // Service-wise Revenue
    const serviceRevenueMap: { [name: string]: number } = {};
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        serviceRevenueMap[item.serviceName] = (serviceRevenueMap[item.serviceName] || 0) + item.total;
      });
    });
    const serviceRevenueChart = Object.entries(serviceRevenueMap)
      .map(([name, total]) => ({ name: name.length > 25 ? name.slice(0, 25) + '...' : name, total: Math.round(total) }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);

    // Simulated Time-Series Revenue Trend (Daily / Monthly over 6 points)
    const revenueTrendChart = [
      { date: 'Feb 2026', revenue: 42000, collections: 40000, patients: 28 },
      { date: 'Mar 2026', revenue: 58000, collections: 54000, patients: 35 },
      { date: 'Apr 2026', revenue: 64000, collections: 61000, patients: 42 },
      { date: 'May 2026', revenue: 51000, collections: 49000, patients: 31 },
      { date: 'Jun 2026', revenue: 78000, collections: 72000, patients: 49 },
      { date: 'Jul 2026', revenue: Math.round(totalRevenue || 85000), collections: Math.round(totalCollections || 79000), patients: patientsCount }
    ];

    return NextResponse.json({
      summary: {
        totalRevenue: Math.round(totalRevenue),
        totalCollections: Math.round(totalCollections),
        totalOutstanding: Math.round(totalOutstanding),
        patientsCount,
        invoiceCount,
        doctorsCount: doctors.length
      },
      charts: {
        revenueTrendChart,
        paymentMethodsChart,
        doctorPerformanceChart,
        serviceRevenueChart
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to generate analytics', details: error.message }, { status: 500 });
  }
}
