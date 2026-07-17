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
  Search,
  Filter,
  Eye,
  Printer,
  Download,
  Share2,
  Trash2,
  PlusCircle,
  Copy,
  CheckCircle2,
  AlertCircle,
  TrendingUp
} from 'lucide-react';

export default function ViewInvoicesPage() {
  const router = useRouter();

  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);

  useEffect(() => {
    fetchInvoices();
  }, [searchQuery, statusFilter, dateFilter]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      let url = `/api/v1/invoices?search=${encodeURIComponent(searchQuery)}&status=${statusFilter}`;
      if (dateFilter) url += `&date=${dateFilter}`;
      const res = await fetch(url);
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

  const handleDeleteInvoice = async (id: string, invNo: string) => {
    if (!confirm(`Are you sure you want to delete invoice ${invNo}? This action will soft-delete the record and create a security audit log.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/v1/invoices/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: 'Super Admin' })
      });
      const data = await res.json();
      if (data.success) {
        setInvoices(invoices.filter(i => i.id !== id));
      } else {
        alert(data.error || 'Failed to delete invoice');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Quick summary stats
  const totalBilled = invoices.reduce((acc, i) => acc + (i.grandTotal || 0), 0);
  const totalPaid = invoices.reduce((acc, i) => acc + (i.paidAmount || 0), 0);
  const totalDue = invoices.reduce((acc, i) => acc + (i.dueAmount || 0), 0);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeSection="invoices" />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title="View Invoice Repository"
          subtitle="Enterprise OPD Tax Invoices, Collections Ledger & Verification Hash"
          onSearch={(val) => setSearchQuery(val)}
          searchPlaceholder="Search invoice #, patient ID, patient name, mobile or doctor..."
        />

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-foreground tracking-tight">OPD Invoices Repository</h1>
                <p className="text-xs text-muted-foreground font-medium">Full historical ledger of all consultations, cosmetic procedures, and pharmacy bills.</p>
              </div>
              <Button onClick={() => router.push('/invoices/new')} className="shrink-0 bg-primary hover:bg-primary-600 text-white font-bold text-xs">
                <PlusCircle className="w-4 h-4 mr-1.5" /> Create New OPD Invoice
              </Button>
            </div>

            {/* Quick Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Filtered Gross Billed</span>
                  <div className="text-xl font-black text-foreground font-mono mt-0.5">₹{totalBilled.toLocaleString()}</div>
                </div>
                <TrendingUp className="w-6 h-6 text-primary" />
              </Card>
              <Card className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Total Collections</span>
                  <div className="text-xl font-black text-emerald-500 font-mono mt-0.5">₹{totalPaid.toLocaleString()}</div>
                </div>
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              </Card>
              <Card className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Pending Dues</span>
                  <div className="text-xl font-black text-rose-500 font-mono mt-0.5">₹{totalDue.toLocaleString()}</div>
                </div>
                <AlertCircle className="w-6 h-6 text-rose-500" />
              </Card>
            </div>

            {/* Filter Panel */}
            <Card className="p-5 space-y-4 bg-muted/20 border-border">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                
                {/* Search input */}
                <div className="md:col-span-5 relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by invoice no, patient name/mobile..."
                    className="w-full rounded-2xl bg-card pl-10 pr-4 py-2.5 text-xs font-semibold text-foreground border border-border focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>

                {/* Status selector */}
                <div className="md:col-span-4 flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground shrink-0">Status:</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['all', 'PAID', 'PARTIAL', 'DUE', 'CANCELLED'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase transition ${
                          statusFilter === st
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-card text-foreground hover:bg-muted border border-border'
                        }`}
                      >
                        {st === 'all' ? 'All' : st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date Filter */}
                <div className="md:col-span-3 flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground shrink-0">Date:</span>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full rounded-2xl bg-card px-3 py-2 text-xs font-semibold border border-border focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  {dateFilter && (
                    <button onClick={() => setDateFilter('')} className="text-xs text-rose-500 font-bold underline">
                      Clear
                    </button>
                  )}
                </div>

              </div>
            </Card>

            {/* Invoices Table */}
            <Card className="p-0 overflow-hidden">
              <div className="p-4 bg-muted/30 border-b border-border flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Showing {invoices.length} Invoices</span>
                <span className="text-xs text-muted-foreground">Sorted chronologically by creation timestamp</span>
              </div>

              {loading ? (
                <div className="p-16 text-center text-sm font-semibold text-muted-foreground">Loading invoices from database...</div>
              ) : invoices.length === 0 ? (
                <div className="p-16 text-center text-sm font-semibold text-muted-foreground">No invoices found matching the current search parameters.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase font-extrabold border-b border-border">
                      <tr>
                        <th className="p-4">Invoice #</th>
                        <th className="p-4">Patient Profile</th>
                        <th className="p-4">Consulting Doctor</th>
                        <th className="p-4">Date & Time</th>
                        <th className="p-4 text-right">Grand Total (₹)</th>
                        <th className="p-4 text-right">Paid (₹)</th>
                        <th className="p-4 text-right">Due (₹)</th>
                        <th className="p-4 text-center">Status</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-medium">
                      {invoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-muted/40 transition">
                          <td className="p-4 font-mono font-bold text-primary">{inv.invoiceNumber}</td>
                          <td className="p-4">
                            <div className="font-bold text-foreground text-sm">{inv.patient?.name || 'N/A'}</div>
                            <div className="text-[11px] text-muted-foreground font-mono">{inv.patient?.patientId} &bull; {inv.patient?.mobile}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-foreground">{inv.doctor?.name || 'Dr. Unnati Sharma'}</div>
                            <div className="text-[10px] text-muted-foreground">{inv.department}</div>
                          </td>
                          <td className="p-4 text-muted-foreground font-mono">
                            <div>{inv.invoiceDate}</div>
                            <div className="text-[10px] opacity-70">{inv.invoiceTime}</div>
                          </td>
                          <td className="p-4 text-right font-mono font-extrabold text-sm text-foreground">₹{inv.grandTotal?.toLocaleString()}</td>
                          <td className="p-4 text-right font-mono font-extrabold text-emerald-500">₹{inv.paidAmount?.toLocaleString()}</td>
                          <td className="p-4 text-right font-mono font-extrabold text-rose-500">₹{inv.dueAmount?.toLocaleString()}</td>
                          <td className="p-4 text-center">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              inv.paymentStatus === 'PAID' ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30' :
                              inv.paymentStatus === 'PARTIAL' ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30' :
                              inv.paymentStatus === 'CANCELLED' ? 'bg-slate-500/15 text-slate-400 border border-slate-500/30' :
                              'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                            }`}>
                              {inv.paymentStatus}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => { setSelectedInvoice(inv); setShowPreviewModal(true); }}
                                className="p-2 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white transition font-bold"
                                title="View & Print A4 Invoice"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => router.push('/invoices/new')}
                                className="p-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground transition"
                                title="Duplicate / New OPD Invoice"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteInvoice(inv.id, inv.invoiceNumber)}
                                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white transition"
                                title="Soft Delete Invoice"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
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

      {/* Preview Modal */}
      <Modal isOpen={showPreviewModal} onClose={() => setShowPreviewModal(false)} title={`Invoice Verification: ${selectedInvoice?.invoiceNumber || ''}`} maxWidth="max-w-5xl">
        <InvoiceTemplateA4 invoice={selectedInvoice} onClose={() => setShowPreviewModal(false)} />
      </Modal>

    </div>
  );
}
