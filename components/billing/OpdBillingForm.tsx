'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Trash2,
  Sparkles,
  UserPlus,
  Stethoscope,
  Calculator,
  CheckCircle2,
  AlertCircle,
  Save,
  Printer,
  Download,
  Share2,
  FileText
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import InvoiceTemplateA4 from './InvoiceTemplateA4';

export default function OpdBillingForm() {
  const router = useRouter();

  // State for Masters
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [clinicSettings, setClinicSettings] = useState<any>({
    name: "Unnati'S Skin Clinic ERM",
    address: "Plot 104, Medical Center Hub, Bandra West, Mumbai 400050",
    phone: "+91 98200 12345",
    gstNumber: "27AAACU1234F1Z8"
  });

  // Selected or New Patient
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [showNewPatientModal, setShowNewPatientModal] = useState<boolean>(false);
  const [newPatient, setNewPatient] = useState({
    name: '', age: '28', gender: 'Female', mobile: '', email: '', address: 'Mumbai', bloodGroup: 'O+', weight: '60', height: '165'
  });

  // Invoice Header
  const [doctorId, setDoctorId] = useState<string>('');
  const [department, setDepartment] = useState<string>('Dermatology & Aesthetics');
  const [consultationType, setConsultationType] = useState<string>('General Consultation');

  // Medical Information
  const [chiefComplaint, setChiefComplaint] = useState<string>('');
  const [diagnosis, setDiagnosis] = useState<string>('');
  const [clinicalNotes, setClinicalNotes] = useState<string>('');
  const [allergyNotes, setAllergyNotes] = useState<string>('None');
  const [followUpDate, setFollowUpDate] = useState<string>('');
  const [weight, setWeight] = useState<string>('65');
  const [height, setHeight] = useState<string>('168');
  const [bmi, setBmi] = useState<number | null>(null);

  // Dynamic Services Table
  const [items, setItems] = useState<any[]>([
    { serviceId: '', serviceName: 'Initial Dermatology Consultation', quantity: 1, unitPrice: 1500, discount: 0, gst: 0, total: 1500 }
  ]);

  // Optional Medicines
  const [medicines, setMedicines] = useState<any[]>([]);

  // Payment State
  const [paymentMode, setPaymentMode] = useState<string>('UPI');
  const [paidAmount, setPaidAmount] = useState<number>(1500);

  // AI & Submission state
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [createdInvoice, setCreatedInvoice] = useState<any>(null);
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);

  // Load masters
  useEffect(() => {
    Promise.all([
      fetch('/api/v1/patients').then(r => r.json()),
      fetch('/api/v1/doctors').then(r => r.json()),
      fetch('/api/v1/services').then(r => r.json())
    ]).then(([pData, dData, sData]) => {
      if (pData?.patients) {
        setPatients(pData.patients);
        if (pData.patients.length > 0) setSelectedPatientId(pData.patients[0].id);
      }
      if (dData?.doctors) {
        setDoctors(dData.doctors);
        if (dData.doctors.length > 0) setDoctorId(dData.doctors[0].id);
      }
      if (sData?.services) {
        setServices(sData.services);
      }
    }).catch(console.error);

    // Default follow up 7 days ahead
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    setFollowUpDate(nextWeek.toISOString().split('T')[0]);
  }, []);

  // Auto calculate BMI
  useEffect(() => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (w && h && h > 0) {
      const hMeters = h / 100;
      setBmi(parseFloat((w / (hMeters * hMeters)).toFixed(1)));
    } else {
      setBmi(null);
    }
  }, [weight, height]);

  // Calculations across dynamic items
  const subtotal = items.reduce((acc, item) => {
    const qty = item.quantity || 1;
    const price = parseFloat(item.unitPrice || 0);
    const disc = parseFloat(item.discount || 0);
    return acc + Math.max(0, qty * price - disc);
  }, 0);

  const totalDiscount = items.reduce((acc, item) => acc + parseFloat(item.discount || 0), 0);

  const totalGst = items.reduce((acc, item) => {
    const qty = item.quantity || 1;
    const price = parseFloat(item.unitPrice || 0);
    const disc = parseFloat(item.discount || 0);
    const base = Math.max(0, qty * price - disc);
    return acc + (base * parseFloat(item.gst || 0)) / 100;
  }, 0);

  const grandTotal = Math.round(subtotal + totalGst);
  const dueAmount = Math.max(0, grandTotal - paidAmount);

  // Auto update paidAmount default when grandTotal changes
  useEffect(() => {
    setPaidAmount(grandTotal);
  }, [grandTotal]);

  const handleServiceSelect = (index: number, serviceId: string) => {
    const srv = services.find(s => s.id === serviceId);
    if (!srv) return;
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      serviceId: srv.id,
      serviceName: srv.name,
      unitPrice: srv.unitPrice,
      gst: srv.gstPercentage,
      total: srv.unitPrice + (srv.unitPrice * srv.gstPercentage) / 100
    };
    setItems(newItems);
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Recalculate row total
    const qty = parseFloat(newItems[index].quantity || 1);
    const price = parseFloat(newItems[index].unitPrice || 0);
    const disc = parseFloat(newItems[index].discount || 0);
    const gst = parseFloat(newItems[index].gst || 0);
    const afterDisc = Math.max(0, qty * price - disc);
    newItems[index].total = afterDisc + (afterDisc * gst) / 100;

    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([...items, { serviceId: '', serviceName: 'Procedure / Consultation', quantity: 1, unitPrice: 1000, discount: 0, gst: 18, total: 1180 }]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const addMedicineRow = () => {
    setMedicines([...medicines, { medicineName: 'Topical Sunscreen Gel SPF 50+', dosage: 'Apply gently twice daily', frequency: '1-0-1', duration: 'Ongoing' }]);
  };

  const removeMedicineRow = (index: number) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleAiAssist = async () => {
    if (!chiefComplaint && !diagnosis) {
      alert("Please enter a chief complaint or diagnosis first so our AI can suggest specialized dermatology treatments!");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch('/api/v1/ai/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'diagnostic_assist', chiefComplaint, diagnosis })
      });
      const data = await res.json();
      if (data.success) {
        if (data.icd10Code && !diagnosis) setDiagnosis(`${data.suggestedDiagnosis || data.icd10Code}`);
        if (data.clinicalNotesSuggestion) setClinicalNotes(data.clinicalNotesSuggestion);
        if (data.recommendedServices && items.length === 1 && items[0].serviceName === 'Initial Dermatology Consultation') {
          const recs = data.recommendedServices.map((s: any) => ({
            serviceId: '',
            serviceName: s.name,
            quantity: 1,
            unitPrice: s.price,
            discount: 0,
            gst: 18,
            total: s.price * 1.18
          }));
          setItems(recs);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreateNewPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPatient)
      });
      const data = await res.json();
      if (data.success) {
        setPatients([data.patient, ...patients]);
        setSelectedPatientId(data.patient.id);
        setShowNewPatientModal(false);
      } else {
        alert(data.error || 'Failed to create patient');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmitInvoice = async (isDraft = false) => {
    if (!selectedPatientId || !doctorId) {
      alert("Please select a valid patient and doctor before saving the invoice.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        patientId: selectedPatientId,
        doctorId,
        department,
        consultationType,
        chiefComplaint,
        diagnosis,
        clinicalNotes,
        allergyNotes,
        followUpDate,
        items,
        medicines,
        paymentMode,
        paidAmount: isDraft ? 0 : paidAmount,
        userName: "Dr. Unnati Sharma"
      };

      const res = await fetch('/api/v1/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setCreatedInvoice(data.invoice);
        setShowPreviewModal(true);
      } else {
        alert(data.error || 'Failed to generate invoice');
      }
    } catch (e) {
      console.error(e);
      alert('Error connecting to backend server');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPatientObj = patients.find(p => p.id === selectedPatientId);

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-teal-900/60 via-slate-900 to-slate-900 border border-teal-500/20 text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 text-teal-300 text-xs font-bold tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> CLINICAL OPD BILLING & EMR
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">Generate OPD Tax Invoice</h2>
          <p className="text-xs text-slate-300 font-medium">Auto-calculations, BMI classification, ICD-10 suggestions, and instant A4 PDF dispatch.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            onClick={handleAiAssist}
            disabled={aiLoading}
            className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-2xl shadow-lg hover:brightness-110"
          >
            <Sparkles className="w-4 h-4 mr-1.5 animate-spin" />
            {aiLoading ? 'Analyzing Case...' : 'AI Clinical & Billing Assistant'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main 12-Section Form */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Section 1: Clinic Details & Doctor selection */}
          <Card className="space-y-6 border-l-4 border-l-teal-500">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <Stethoscope className="w-5 h-5 text-primary" />
                <h3 className="font-extrabold text-base text-foreground">1. Consulting Doctor & Department</h3>
              </div>
              <span className="text-xs font-mono font-bold text-muted-foreground">GSTIN: {clinicSettings?.gstNumber}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Specialist Doctor *</label>
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2.5 text-sm font-semibold border border-border focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.department.split('&')[0].trim()})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm font-semibold border border-border focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Consultation Type</label>
                <select
                  value={consultationType}
                  onChange={(e) => setConsultationType(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2.5 text-sm font-semibold border border-border focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="Initial Consultation">Initial Consultation</option>
                  <option value="Follow-up">Follow-up Consultation</option>
                  <option value="Cosmetic Procedure">Cosmetic / Laser Procedure</option>
                  <option value="Emergency Consultation">Emergency Assessment</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Section 2: Patient Information */}
          <Card className="space-y-6 border-l-4 border-l-blue-500">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <UserPlus className="w-5 h-5 text-blue-500" />
                <h3 className="font-extrabold text-base text-foreground">2. Patient Information (EMR Profile)</h3>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowNewPatientModal(true)}
                className="text-blue-500 border-blue-500/30 hover:bg-blue-500/10"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Register New Patient
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Select Patient *</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2.5 text-sm font-semibold border border-border focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.patientId} - {p.mobile})</option>
                  ))}
                </select>
              </div>

              {selectedPatientObj && (
                <div className="p-3.5 rounded-2xl bg-muted/50 border border-border flex flex-col justify-between text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-foreground">{selectedPatientObj.name} ({selectedPatientObj.age}Y/{selectedPatientObj.gender?.charAt(0)})</span>
                    <span className="font-mono px-2 py-0.5 rounded bg-primary/10 text-primary font-bold">{selectedPatientObj.bloodGroup || 'O+'}</span>
                  </div>
                  <div className="text-muted-foreground pt-1">Contact: {selectedPatientObj.mobile} | {selectedPatientObj.address || 'Mumbai'}</div>
                </div>
              )}
            </div>
          </Card>

          {/* Section 3: Medical Assessment & Vitals */}
          <Card className="space-y-6 border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-base text-foreground">3. Medical Assessment & Vitals</h3>
              </div>
              {bmi && (
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  bmi < 18.5 ? 'bg-amber-500/15 text-amber-500' :
                  bmi <= 24.9 ? 'bg-emerald-500/15 text-emerald-500' :
                  'bg-rose-500/15 text-rose-500'
                }`}>
                  BMI: {bmi} kg/m² ({bmi < 18.5 ? 'Underweight' : bmi <= 24.9 ? 'Normal' : 'Overweight'})
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Weight (kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Height (cm)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Follow-up Date</label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Allergy Notes</label>
                <input
                  type="text"
                  value={allergyNotes}
                  onChange={(e) => setAllergyNotes(e.target.value)}
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border focus:ring-2 focus:ring-amber-500 focus:outline-none text-rose-400 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Chief Complaint</label>
                <textarea
                  rows={2}
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="e.g. Cystic facial acne and post-inflammatory erythema..."
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2.5 text-sm border border-border focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Clinical Diagnosis & Notes</label>
                <textarea
                  rows={2}
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Moderate Acne Vulgaris Grade 3. Performed Salicylic Acid peel..."
                  className="w-full rounded-2xl bg-muted/60 px-4 py-2.5 text-sm border border-border focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </Card>

          {/* Section 4: Dynamic Services Table */}
          <Card className="space-y-6 border-l-4 border-l-emerald-500">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <Calculator className="w-5 h-5 text-emerald-500" />
                <h3 className="font-extrabold text-base text-foreground">4. Billed Services & Procedures</h3>
              </div>
              <Button size="sm" onClick={addItemRow} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Service Row
              </Button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-muted-foreground text-xs uppercase font-extrabold">
                  <tr>
                    <th className="p-3.5">Service / Procedure</th>
                    <th className="p-3.5 w-20 text-center">Qty</th>
                    <th className="p-3.5 w-32 text-right">Unit Price (₹)</th>
                    <th className="p-3.5 w-28 text-right">Discount (₹)</th>
                    <th className="p-3.5 w-24 text-center">GST (%)</th>
                    <th className="p-3.5 w-32 text-right">Total (₹)</th>
                    <th className="p-3.5 w-12 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-medium">
                  {items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-muted/30">
                      <td className="p-2.5">
                        <select
                          value={item.serviceId}
                          onChange={(e) => handleServiceSelect(idx, e.target.value)}
                          className="w-full rounded-xl bg-muted/60 px-3 py-2 text-xs font-bold border border-border focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        >
                          <option value="">-- Custom / Select from Catalog --</option>
                          {services.map(s => (
                            <option key={s.id} value={s.id}>{s.name} (₹{s.unitPrice})</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={item.serviceName}
                          onChange={(e) => handleItemChange(idx, 'serviceName', e.target.value)}
                          className="w-full mt-1.5 rounded-xl bg-muted/30 px-3 py-1.5 text-xs font-semibold border border-border focus:outline-none"
                          placeholder="Service description..."
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full rounded-xl bg-muted/60 px-2.5 py-1.5 text-center text-xs font-mono font-bold border border-border"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                          className="w-full rounded-xl bg-muted/60 px-2.5 py-1.5 text-right text-xs font-mono font-bold border border-border"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={item.discount}
                          onChange={(e) => handleItemChange(idx, 'discount', parseFloat(e.target.value) || 0)}
                          className="w-full rounded-xl bg-muted/60 px-2.5 py-1.5 text-right text-xs font-mono font-bold border border-border text-emerald-500"
                        />
                      </td>
                      <td className="p-2.5">
                        <select
                          value={item.gst}
                          onChange={(e) => handleItemChange(idx, 'gst', parseFloat(e.target.value) || 0)}
                          className="w-full rounded-xl bg-muted/60 px-2 py-1.5 text-center text-xs font-mono font-bold border border-border"
                        >
                          <option value={0}>0%</option>
                          <option value={5}>5%</option>
                          <option value={12}>12%</option>
                          <option value={18}>18%</option>
                        </select>
                      </td>
                      <td className="p-2.5 text-right font-mono font-black text-sm text-foreground">
                        ₹{parseFloat(item.total || 0).toLocaleString()}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          className="p-1.5 rounded-xl text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition"
                          title="Remove row"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Section 5: Optional Prescriptions */}
          <Card className="space-y-6 border-l-4 border-l-indigo-500">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-indigo-500" />
                <h3 className="font-extrabold text-base text-foreground">5. Prescribed Dermatology Medicines (Optional)</h3>
              </div>
              <Button size="sm" variant="outline" onClick={addMedicineRow} className="text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/10">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Medicine
              </Button>
            </div>

            {medicines.length === 0 ? (
              <p className="text-xs text-muted-foreground italic text-center py-4">No medications added to this invoice. Click &apos;Add Medicine&apos; if needed.</p>
            ) : (
              <div className="space-y-3">
                {medicines.map((med, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-2xl bg-muted/30 border border-border items-center">
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={med.medicineName}
                        onChange={(e) => {
                          const m = [...medicines]; m[idx].medicineName = e.target.value; setMedicines(m);
                        }}
                        placeholder="Medicine Name (e.g. Azelaic Acid 20%)"
                        className="w-full rounded-xl bg-card px-3 py-1.5 text-xs font-bold border border-border"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={med.dosage}
                        onChange={(e) => {
                          const m = [...medicines]; m[idx].dosage = e.target.value; setMedicines(m);
                        }}
                        placeholder="Dosage / Directions"
                        className="w-full rounded-xl bg-card px-3 py-1.5 text-xs border border-border"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={med.frequency}
                        onChange={(e) => {
                          const m = [...medicines]; m[idx].frequency = e.target.value; setMedicines(m);
                        }}
                        placeholder="1-0-1 after food"
                        className="w-full rounded-xl bg-card px-3 py-1.5 text-xs font-mono border border-border text-center"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={med.duration}
                        onChange={(e) => {
                          const m = [...medicines]; m[idx].duration = e.target.value; setMedicines(m);
                        }}
                        placeholder="14 days"
                        className="w-full rounded-xl bg-card px-3 py-1.5 text-xs border border-border text-center"
                      />
                    </div>
                    <div className="sm:col-span-1 text-center">
                      <button onClick={() => removeMedicineRow(idx)} className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-xl">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>

        {/* Right Sticky Billing Summary & Payment Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="sticky top-28 space-y-6">
            
            <Card className="space-y-6 bg-gradient-to-b from-card to-muted/30 border-primary/30 shadow-glass-md">
              <h3 className="font-extrabold text-lg text-foreground border-b border-border pb-4 flex items-center justify-between">
                <span>Billing Summary</span>
                <span className="text-xs font-mono font-normal text-teal-500">INR Currency</span>
              </h3>

              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between text-muted-foreground font-medium">
                  <span>Gross Subtotal:</span>
                  <span className="font-mono text-foreground font-bold">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-500 font-medium">
                  <span>Total Discount:</span>
                  <span className="font-mono font-bold">-₹{totalDiscount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-muted-foreground font-medium border-b border-border pb-3">
                  <span>Total GST (18% / Exempt):</span>
                  <span className="font-mono text-foreground font-bold">₹{totalGst.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center py-2 text-lg font-black text-foreground">
                  <span>Grand Total:</span>
                  <span className="font-mono text-2xl text-primary">₹{grandTotal.toLocaleString()}</span>
                </div>

                {/* Payment Mode Selector */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Payment Mode</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['UPI', 'CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'WALLET'].map(mode => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPaymentMode(mode)}
                        className={`px-3 py-2 rounded-xl text-[11px] font-extrabold uppercase transition ${
                          paymentMode === mode
                            ? 'bg-primary text-white shadow-md shadow-primary/25'
                            : 'bg-muted/60 text-foreground hover:bg-muted border border-border'
                        }`}
                      >
                        {mode.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className="text-xs font-bold text-foreground">Amount Paid (₹)</label>
                  <input
                    type="number"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-2xl bg-muted/60 px-4 py-2.5 text-base font-mono font-bold border border-border focus:ring-2 focus:ring-primary focus:outline-none text-emerald-500"
                  />
                </div>

                <div className="flex justify-between items-center text-sm font-extrabold text-rose-500 pt-1">
                  <span>Due Balance:</span>
                  <span className="font-mono text-base">₹{dueAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-border">
                <Button
                  onClick={() => handleSubmitInvoice(false)}
                  disabled={submitting}
                  className="w-full py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-extrabold text-sm shadow-lg shadow-teal-600/30"
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  {submitting ? 'Issuing Tax Invoice...' : 'Issue & Generate A4 Invoice'}
                </Button>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    onClick={() => handleSubmitInvoice(true)}
                    disabled={submitting}
                    className="w-full text-xs py-2.5"
                  >
                    <Save className="w-4 h-4 mr-1.5" /> Save Draft
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => router.push('/invoices')}
                    className="w-full text-xs py-2.5 text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>

          </div>
        </div>

      </div>

      {/* New Patient Registration Modal */}
      <Modal isOpen={showNewPatientModal} onClose={() => setShowNewPatientModal(false)} title="Register New Dermatology Patient">
        <form onSubmit={handleCreateNewPatient} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold">Patient Full Name *</label>
              <input
                required
                type="text"
                value={newPatient.name}
                onChange={e => setNewPatient({ ...newPatient, name: e.target.value })}
                placeholder="e.g. Kabir Malhotra"
                className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Mobile Number *</label>
              <input
                required
                type="text"
                value={newPatient.mobile}
                onChange={e => setNewPatient({ ...newPatient, mobile: e.target.value })}
                placeholder="98XXXXXX00"
                className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold">Age</label>
              <input
                type="number"
                value={newPatient.age}
                onChange={e => setNewPatient({ ...newPatient, age: e.target.value })}
                className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Gender</label>
              <select
                value={newPatient.gender}
                onChange={e => setNewPatient({ ...newPatient, gender: e.target.value })}
                className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Blood Group</label>
              <input
                type="text"
                value={newPatient.bloodGroup}
                onChange={e => setNewPatient({ ...newPatient, bloodGroup: e.target.value })}
                className="w-full rounded-2xl bg-muted/60 px-4 py-2 text-sm border border-border font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setShowNewPatientModal(false)}>Cancel</Button>
            <Button type="submit">Register Patient & Select</Button>
          </div>
        </form>
      </Modal>

      {/* Invoice Created A4 Preview Modal */}
      <Modal isOpen={showPreviewModal} onClose={() => setShowPreviewModal(false)} title={`Invoice Issued successfully: ${createdInvoice?.invoiceNumber || ''}`} maxWidth="max-w-5xl">
        <InvoiceTemplateA4 invoice={createdInvoice} clinicSettings={clinicSettings} onClose={() => setShowPreviewModal(false)} />
      </Modal>

    </div>
  );
}
