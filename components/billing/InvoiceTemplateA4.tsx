'use client';

import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import { generateInvoicePDF } from './PdfGenerator';
import { Printer, Download, Share2, Mail, CheckCircle, ShieldCheck } from 'lucide-react';

interface InvoiceTemplateA4Props {
  invoice: any;
  clinicSettings?: any;
  onClose?: () => void;
}

export default function InvoiceTemplateA4({ invoice, clinicSettings, onClose }: InvoiceTemplateA4Props) {
  const barcodeRef = useRef<HTMLCanvasElement | null>(null);
  const qrcodeRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (barcodeRef.current && invoice?.invoiceNumber) {
      try {
        JsBarcode(barcodeRef.current, invoice.invoiceNumber, {
          format: 'CODE128',
          width: 1.8,
          height: 38,
          displayValue: false,
          margin: 0,
          lineColor: '#0f172a'
        });
      } catch (err) {
        console.error('Barcode error:', err);
      }
    }

    if (qrcodeRef.current && invoice?.invoiceNumber) {
      const verifyUrl = `https://unnatisskinclinic.com/verify/${invoice.invoiceNumber}?amt=${invoice.grandTotal}`;
      QRCode.toCanvas(qrcodeRef.current, verifyUrl, { width: 84, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } }, (err) => {
        if (err) console.error('QR code error:', err);
      });
    }
  }, [invoice]);

  const handleDownloadPdf = () => {
    const doc = generateInvoicePDF(invoice, clinicSettings);
    doc.save(`${invoice?.invoiceNumber || 'OPD_Invoice'}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    const phone = invoice?.patient?.mobile || '';
    const text = `Hello ${invoice?.patient?.name || 'Patient'},\n\nHere is your OPD Tax Invoice *${invoice?.invoiceNumber}* from *${clinicSettings?.name || "Unnati'S Skin Clinic ERM"}* dated ${invoice?.invoiceDate || 'Today'}.\n\n*Consultation / Doctor:* ${invoice?.doctor?.name || 'Dr. Unnati Sharma'}\n*Grand Total:* ₹${invoice?.grandTotal || 0}\n*Amount Paid:* ₹${invoice?.paidAmount || 0}\n*Due Balance:* ₹${invoice?.dueAmount || 0}\n\nThank you for choosing us for your dermatology and skin wellness needs! To download your PDF or book your follow-up, visit our clinic portal.`;
    const url = `https://wa.me/91${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleEmailShare = () => {
    const email = invoice?.patient?.email || 'patient@example.com';
    const subject = `OPD Tax Invoice ${invoice?.invoiceNumber} - Unnati'S Skin Clinic ERM`;
    const body = `Dear ${invoice?.patient?.name || 'Patient'},\n\nPlease find details of your invoice ${invoice?.invoiceNumber} generated on ${invoice?.invoiceDate || 'Today'}.\n\nGrand Total: INR ${invoice?.grandTotal}\nPaid: INR ${invoice?.paidAmount}\n\nWarm Regards,\nUnnati'S Skin Clinic ERM Team`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  if (!invoice) return <div className="p-8 text-center">No invoice selected for preview</div>;

  return (
    <div className="flex flex-col gap-6">
      
      {/* Action Toolbar (Non-printable) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-muted/60 border border-border">
        <div className="flex items-center gap-2 text-xs font-bold text-foreground">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>A4 Print Ready &mdash; Digital Verification Hash Active</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary-600 text-white text-xs font-bold transition shadow-sm"
          >
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-sm dark:bg-slate-800"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <button
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
          >
            <Share2 className="w-4 h-4" /> WhatsApp Share
          </button>
          <button
            onClick={handleEmailShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card hover:bg-muted text-foreground border border-border text-xs font-bold transition shadow-sm"
          >
            <Mail className="w-4 h-4" /> Email PDF
          </button>
        </div>
      </div>

      {/* Printable A4 Canvas Container */}
      <div id="printable-invoice" className="w-full max-w-[850px] mx-auto bg-white text-slate-900 p-8 md:p-12 rounded-3xl shadow-glass-lg border border-slate-200 font-sans leading-normal selection:bg-teal-100 selection:text-teal-900">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start border-b-2 border-teal-600 pb-6 gap-6">
          <div className="space-y-1.5 max-w-md">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-teal-600 flex items-center justify-center text-white font-black text-xl">
                U
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                {clinicSettings?.name || "Unnati'S Skin Clinic ERM"}
              </h1>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {clinicSettings?.address || "Plot 104, Medical Center Hub, Bandra West, Mumbai 400050"}
            </p>
            <p className="text-xs text-slate-600">
              <strong className="text-slate-900">Phone:</strong> {clinicSettings?.phone || "+91 98200 12345"} | <strong className="text-slate-900">GSTIN:</strong> {clinicSettings?.gstNumber || "27AAACU1234F1Z8"}
            </p>
          </div>

          <div className="flex flex-col items-end text-right space-y-2">
            <span className="px-3 py-1 rounded-lg bg-teal-50 text-teal-800 text-xs font-black uppercase tracking-widest border border-teal-200">
              OPD TAX INVOICE
            </span>
            <div className="text-sm font-extrabold text-slate-900 font-mono">
              {invoice?.invoiceNumber || 'INV-2026-1001'}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Date: <span className="text-slate-900 font-semibold">{invoice?.invoiceDate || new Date().toISOString().split('T')[0]}</span> | Time: {invoice?.invoiceTime || '10:30 AM'}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <canvas ref={barcodeRef} className="h-10" />
            </div>
          </div>
        </div>

        {/* Doctor & Patient Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-xs">
          <div className="space-y-1.5 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">Consulting Specialist</div>
            <div className="text-sm font-black text-slate-900">{invoice?.doctor?.name || 'Dr. Unnati Sharma'}</div>
            <div className="text-slate-600">{invoice?.department || invoice?.doctor?.department || 'Aesthetic & Laser Dermatology'}</div>
            <div className="text-slate-500">Reg No: <span className="font-semibold text-slate-700">{invoice?.doctor?.registrationNo || 'MHC-2012-48291'}</span></div>
            <div className="text-slate-500">Consultation Type: <span className="font-semibold text-slate-700">{invoice?.consultationType || 'General Consultation'}</span></div>
          </div>

          <div className="space-y-1.5 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">Patient Details</div>
              <span className="font-mono text-xs font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded">{invoice?.patient?.patientId || 'PAT-2026-001'}</span>
            </div>
            <div className="text-sm font-black text-slate-900">{invoice?.patient?.name || 'Aarav Patel'} ({invoice?.patient?.age || '28'}Y / {invoice?.patient?.gender || 'Male'})</div>
            <div className="text-slate-600">Mobile: <span className="font-bold text-slate-900">{invoice?.patient?.mobile || '+91 9876543210'}</span></div>
            <div className="text-slate-600 truncate">{invoice?.patient?.address || 'Mumbai, Maharashtra'}</div>
            {invoice?.patient?.bmi && (
              <div className="text-slate-600">Vitals BMI: <span className="font-bold text-teal-700">{invoice.patient.bmi} kg/m²</span></div>
            )}
          </div>
        </div>

        {/* Clinical Assessment Box if provided */}
        {(invoice?.chiefComplaint || invoice?.diagnosis) && (
          <div className="my-5 p-4 rounded-2xl bg-teal-50/50 border border-teal-100 text-xs space-y-1">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-teal-800">Clinical Assessment</div>
            {invoice?.chiefComplaint && <p><strong className="text-slate-800">Chief Complaint:</strong> {invoice.chiefComplaint}</p>}
            {invoice?.diagnosis && <p><strong className="text-slate-800">Diagnosis:</strong> {invoice.diagnosis}</p>}
            {invoice?.clinicalNotes && <p className="text-slate-600 pt-1 italic">{invoice.clinicalNotes}</p>}
          </div>
        )}

        {/* Services & Procedures Table */}
        <div className="py-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-2.5">Billed Services & Procedures</h4>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3 w-12 text-center">#</th>
                  <th className="p-3">Service Description</th>
                  <th className="p-3 text-center w-16">Qty</th>
                  <th className="p-3 text-right w-24">Unit Price</th>
                  <th className="p-3 text-right w-20">Discount</th>
                  <th className="p-3 text-center w-16">GST</th>
                  <th className="p-3 text-right w-28">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium">
                {(invoice?.items && invoice.items.length > 0 ? invoice.items : [
                  { serviceName: 'Dermatology Consultation & Laser Procedure', quantity: 1, unitPrice: 5000, discount: 0, gst: 18, total: 5000 }
                ]).map((item: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 text-center text-slate-500 font-bold">{idx + 1}</td>
                    <td className="p-3 text-slate-900 font-bold">{item.serviceName}</td>
                    <td className="p-3 text-center font-mono">{item.quantity}</td>
                    <td className="p-3 text-right font-mono">₹{parseFloat(item.unitPrice || 0).toLocaleString()}</td>
                    <td className="p-3 text-right font-mono text-emerald-700">{item.discount ? `-₹${item.discount}` : '₹0'}</td>
                    <td className="p-3 text-center text-slate-600 font-mono">{item.gst || 0}%</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900">₹{parseFloat(item.total || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Medicines / Prescriptions Table if present */}
        {invoice?.medicines && invoice.medicines.length > 0 && (
          <div className="py-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-teal-700 mb-2.5">Prescribed Dermatology Medications</h4>
            <div className="overflow-x-auto rounded-2xl border border-teal-200 bg-teal-50/30">
              <table className="w-full text-left text-xs">
                <thead className="bg-teal-700 text-white font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3 w-12 text-center">#</th>
                    <th className="p-3">Medicine Name & Strength</th>
                    <th className="p-3">Dosage Instructions</th>
                    <th className="p-3 text-center">Frequency</th>
                    <th className="p-3 text-center">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100 font-medium">
                  {invoice.medicines.map((med: any, idx: number) => (
                    <tr key={idx}>
                      <td className="p-3 text-center text-slate-500">{idx + 1}</td>
                      <td className="p-3 text-slate-900 font-bold">{med.medicineName}</td>
                      <td className="p-3 text-slate-700">{med.dosage}</td>
                      <td className="p-3 text-center font-mono text-teal-800 font-bold">{med.frequency}</td>
                      <td className="p-3 text-center font-mono">{med.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payment Breakdown Panel & QR Code */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-6 border-t border-slate-200 text-xs">
          <div className="md:col-span-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-white border border-slate-200 rounded-2xl shadow-sm shrink-0">
                <canvas ref={qrcodeRef} />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">Scan to Verify & Pay</div>
                <div className="font-bold text-slate-800">Secure Online Verification</div>
                <div className="text-[10px] text-slate-500">Includes GST breakdown & digital clinic timestamp.</div>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="font-bold text-slate-700">Terms & Conditions:</p>
              <p>1. Follow-up consultation within 7 days is complimentary.</p>
              <p>2. Subject to Mumbai Jurisdiction. Consent strictly valid.</p>
            </div>
          </div>

          <div className="md:col-span-6 space-y-2.5 bg-slate-50 p-5 rounded-2xl border border-slate-200">
            <div className="flex justify-between text-slate-600 font-medium">
              <span>Subtotal:</span>
              <span className="font-mono">₹{((invoice?.consultationCharges || 0) + (invoice?.procedureCharges || 0) + (invoice?.medicineCharges || 0)).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>Total Discount:</span>
              <span className="font-mono">-₹{(invoice?.totalDiscount || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600 font-medium border-b border-slate-200 pb-2">
              <span>Total GST:</span>
              <span className="font-mono">₹{(invoice?.totalGst || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-base font-black text-slate-900 pt-1">
              <span>Grand Total:</span>
              <span className="font-mono text-teal-700">₹{(invoice?.grandTotal || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-emerald-700 pt-1">
              <span>Amount Paid:</span>
              <span className="font-mono">₹{(invoice?.paidAmount || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-rose-600">
              <span>Due Balance:</span>
              <span className="font-mono">₹{(invoice?.dueAmount || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Digital Signature Footer */}
        <div className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-end text-xs text-slate-600">
          <div>
            <span className="inline-block px-2.5 py-1 rounded bg-teal-50 text-teal-800 font-bold border border-teal-200 text-[10px]">
              {invoice?.paymentStatus || 'PAID'}
            </span>
            {invoice?.followUpDate && (
              <p className="mt-2 text-slate-500 font-medium">Recommended Next Follow-up: <strong className="text-slate-800">{invoice.followUpDate}</strong></p>
            )}
          </div>

          <div className="text-center space-y-1">
            <div className="font-bold text-slate-900 pt-4 border-t border-slate-400 w-48 mx-auto">
              {invoice?.doctor?.name || 'Dr. Unnati Sharma'}
            </div>
            <div className="text-[10px] text-slate-500">Authorized Medical Specialist</div>
          </div>
        </div>

      </div>
    </div>
  );
}
