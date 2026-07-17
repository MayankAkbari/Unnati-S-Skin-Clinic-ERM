'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/ui/Navbar';
import Sidebar from '@/components/ui/Sidebar';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import InvoiceTemplateA4 from '@/components/billing/InvoiceTemplateA4';
import {
  FileText,
  PlusCircle,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Eye,
  Printer,
  Download,
  Share2,
  ShieldCheck,
  Calendar,
  Filter
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();

  // Instant search state on Card 1
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState<boolean>(false);

  // Summary KPI statistics
  const [summary, setSummary] = useState<any>({
    totalRevenue: 85000,
    totalCollections: 79000,
    totalOutstanding: 6000,
    patientsCount: 12,
    invoiceCount: 15
  });

  useEffect(() => {
    fetchInvoices();
    fetch('/api/v1/analytics?timeframe=monthly')
      .then(r => r.json())
      .then(d => {
        if (d?.summary) setSummary(d.summary);
      })
      .catch(console.error);
  }, [searchQuery, statusFilter]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/invoices?search=${encodeURIComponent(searchQuery)}&status=${statusFilter}&limit=6`);
      const data = await res.json();
      if (data?.invoices) {
        setInvoices(data.invoices);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenInvoicePreview = (inv: any) => {
    setSelectedInvoice(inv);
    setShowInvoiceModal(true);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeSection="dashboard" />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title="Unnati'S Skin Clinic ERM"
          subtitle="Aesthetic & Clinical Dermatology Enterprise Suite"
          onSearch={(val) => setSearchQuery(val)}
          searchPlaceholder="Global search across patient ID, mobile or invoice #..."
        />

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-8">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Hero Welcome & AI Tip */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-900/40 via-slate-900/70 to-slate-900/90 border border-teal-500/20 p-8 text-white shadow-xl">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-xs font-bold tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> WELCOME TO UNNATI&apos;S SKIN CLINIC ERM
                  </div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-white">
                    Experience Next-Generation Clinic Management
                  </h1>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Zero latency OPD billing, automatic BMI calculations, dermatology procedure tracking, and instant verifiable QR/Barcode A4 PDF invoices.
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    onClick={() => router.push('/invoices/new')}
                    className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-teal-500/25 hover:brightness-110"
                  >
                    <PlusCircle className="w-5 h-5 mr-2" /> New Invoice (OPD)
                  </Button>
                </div>
              </div>
            </div>

            {/* TWO PRIMARY ACTION CARDS (Per Master Prompt Requirement) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-lg font-black tracking-tight text-foreground uppercase">Primary Action Dashboard Cards</h2>
                <span className="text-xs font-semibold text-muted-foreground">Select an action below to manage clinic workflows</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* CARD 1: VIEW INVOICE CARD */}
                <Card className="flex flex-col justify-between border-2 border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 shadow-glass-md transition duration-300 hover:border-primary/50">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="h-14 w-14 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-primary shadow-sm">
                        <FileText className="w-7 h-7" />
                      </div>
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs">
                        {summary.invoiceCount} Total Invoices
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-2xl font-black text-foreground tracking-tight">View Invoice Repository</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                        Search across Invoice Number, Patient Name, Mobile Number, Date, Doctor, or Payment Status (`PAID`, `PARTIAL`, `DUE`).
                      </p>
                    </div>

                    {/* Quick Search & Filter Toolbar inside Card 1 */}
                    <div className="space-y-3 pt-2">
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search invoice #, patient name or mobile..."
                          className="w-full rounded-2xl bg-muted/60 pl-10 pr-4 py-2.5 text-xs font-semibold text-foreground placeholder:text-muted-foreground border border-border focus:ring-2 focus:ring-primary focus:outline-none"
                        />
                      </div>

                      {/* Status Pills */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {['all', 'PAID', 'PARTIAL', 'DUE'].map((status) => (
                          <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-3 py-1 rounded-xl text-[10px] font-extrabold uppercase transition ${
                              statusFilter === status
                                ? 'bg-primary text-white shadow-sm'
                                : 'bg-muted/60 text-muted-foreground hover:text-foreground border border-border'
                            }`}
                          >
                            {status === 'all' ? 'All Status' : status}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-border mt-6 flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-600 dark:text-teal-400">Advanced filtering & export active</span>
                    <Button
                      onClick={() => router.push('/invoices')}
                      size="sm"
                      className="bg-primary hover:bg-primary-600 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-md shadow-primary/20"
                    >
                      Open Full Repository <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </div>
                </Card>

                {/* CARD 2: NEW INVOICE CARD */}
                <Card
                  onClick={() => router.push('/invoices/new')}
                  hoverEffect
                  className="flex flex-col justify-between border-2 border-emerald-500/30 bg-gradient-to-br from-card via-card to-emerald-500/10 shadow-glass-md group"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition duration-300 shadow-sm">
                        <PlusCircle className="w-7 h-7" />
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 font-bold text-xs flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Under 3 Clicks
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-2xl font-black text-foreground tracking-tight group-hover:text-emerald-500 transition">
                        New Invoice (OPD Billing)
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                        Click to open our comprehensive 12-section OPD Billing Form. Supports multi-service dynamic rows, medicines, BMI vitals, split payments, and 1-click WhatsApp dispatch.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="p-3 rounded-2xl bg-muted/40 border border-border flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="font-bold text-foreground">Auto GST & Discounts</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-muted/40 border border-border flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="font-bold text-foreground">QR & Barcode A4 PDF</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-border mt-6 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Ready to issue tax invoice</span>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-md shadow-emerald-600/25 group-hover:translate-x-1 transition"
                    >
                      Open Billing Form <PlusCircle className="w-4 h-4 ml-1.5" />
                    </Button>
                  </div>
                </Card>

              </div>
            </div>

            {/* Practice Summary KPIs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5 flex items-center justify-between bg-card border border-border">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Monthly Revenue</span>
                  <div className="text-2xl font-black text-foreground font-mono">₹{summary?.totalRevenue?.toLocaleString() || '85,000'}</div>
                  <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1">+14.2% vs last month</span>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </Card>

              <Card className="p-5 flex items-center justify-between bg-card border border-border">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Cash Collections</span>
                  <div className="text-2xl font-black text-foreground font-mono">₹{summary?.totalCollections?.toLocaleString() || '79,000'}</div>
                  <span className="text-[11px] font-semibold text-teal-400">92.9% collection rate</span>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <CreditCard className="w-6 h-6" />
                </div>
              </Card>

              <Card className="p-5 flex items-center justify-between bg-card border border-border">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Active Patients</span>
                  <div className="text-2xl font-black text-foreground font-mono">{summary?.patientsCount || '12'}</div>
                  <span className="text-[11px] font-semibold text-indigo-400">EMR / EHR Registered</span>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                  <Users className="w-6 h-6" />
                </div>
              </Card>

              <Card className="p-5 flex items-center justify-between bg-card border border-border">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Outstanding Dues</span>
                  <div className="text-2xl font-black text-rose-500 font-mono">₹{summary?.totalOutstanding?.toLocaleString() || '6,000'}</div>
                  <span className="text-[11px] font-semibold text-muted-foreground">Automated reminder queued</span>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                  <AlertCircle className="w-6 h-6" />
                </div>
              </Card>
            </div>

            {/* Recent Invoices Quick Table */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="space-y-0.5">
                  <h3 className="font-extrabold text-base text-foreground flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" /> Recent OPD Invoices
                  </h3>
                  <p className="text-xs text-muted-foreground">Click any row to view, verify QR code, print A4, or send via WhatsApp</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => router.push('/invoices')} className="text-xs">
                  View All Invoices ({summary.invoiceCount}) <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>

              {loading ? (
                <div className="p-12 text-center text-muted-foreground text-sm font-semibold">Loading recent invoices from PostgreSQL/SQLite...</div>
              ) : invoices.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground text-sm font-semibold">No invoices matching current search query</div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase font-extrabold">
                      <tr>
                        <th className="p-3.5">Invoice #</th>
                        <th className="p-3.5">Patient Name</th>
                        <th className="p-3.5">Consulting Doctor</th>
                        <th className="p-3.5 text-center">Date</th>
                        <th className="p-3.5 text-right">Grand Total (₹)</th>
                        <th className="p-3.5 text-right">Paid (₹)</th>
                        <th className="p-3.5 text-center">Status</th>
                        <th className="p-3.5 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-medium">
                      {invoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-muted/30 transition">
                          <td className="p-3.5 font-mono font-bold text-primary">{inv.invoiceNumber}</td>
                          <td className="p-3.5">
                            <div className="font-bold text-foreground">{inv.patient?.name || 'N/A'}</div>
                            <div className="text-[10px] text-muted-foreground">{inv.patient?.mobile}</div>
                          </td>
                          <td className="p-3.5 font-semibold text-foreground">{inv.doctor?.name || 'Dr. Unnati Sharma'}</td>
                          <td className="p-3.5 text-center text-muted-foreground font-mono">{inv.invoiceDate}</td>
                          <td className="p-3.5 text-right font-mono font-bold text-foreground">₹{inv.grandTotal?.toLocaleString()}</td>
                          <td className="p-3.5 text-right font-mono font-bold text-emerald-500">₹{inv.paidAmount?.toLocaleString()}</td>
                          <td className="p-3.5 text-center">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                              inv.paymentStatus === 'PAID' ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/20' :
                              inv.paymentStatus === 'PARTIAL' ? 'bg-amber-500/15 text-amber-500 border border-amber-500/20' :
                              'bg-rose-500/15 text-rose-500 border border-rose-500/20'
                            }`}>
                              {inv.paymentStatus}
                            </span>
                          </td>
                          <td className="p-3.5 text-center">
                            <button
                              onClick={() => handleOpenInvoicePreview(inv)}
                              className="px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white font-bold transition text-xs flex items-center gap-1.5 mx-auto"
                            >
                              <Eye className="w-3.5 h-3.5" /> Preview & Print
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

          </div>
        </main>
      </div>

      {/* Invoice Modal for Quick Preview & Print */}
      <Modal isOpen={showInvoiceModal} onClose={() => setShowInvoiceModal(false)} title={`Invoice Preview: ${selectedInvoice?.invoiceNumber || ''}`} maxWidth="max-w-5xl">
        <InvoiceTemplateA4 invoice={selectedInvoice} onClose={() => setShowInvoiceModal(false)} />
      </Modal>

    </div>
  );
}
