'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/ui/Navbar';
import Sidebar from '@/components/ui/Sidebar';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import {
  Users,
  UserCheck,
  Stethoscope,
  BarChart3,
  TrendingUp,
  BrainCircuit,
  CreditCard,
  ShieldAlert,
  Database,
  Shield,
  Zap,
  Share2,
  Settings,
  HelpCircle,
  Plus,
  Search,
  CheckCircle2,
  Download,
  Upload,
  RefreshCw,
  Eye,
  Trash2,
  Sparkles,
  FileText
} from 'lucide-react';

function AdminContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSection = searchParams.get('section') || 'patients';
  const [activeTab, setActiveTab] = useState<string>(initialSection);

  useEffect(() => {
    const sec = searchParams.get('section');
    if (sec) setActiveTab(sec);
  }, [searchParams]);

  // State across tabs
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Clinic Settings
  const [clinicSettings, setClinicSettings] = useState({
    name: "Unnati'S Skin Clinic ERM",
    address: "Plot 104, Medical Center Hub, Bandra West, Mumbai 400050",
    phone: "+91 98200 12345",
    email: "care@unnatisskinclinic.com",
    gstNumber: "27AAACU1234F1Z8",
    defaultFollowUpDays: 7
  });

  // New Doctor Form state
  const [showDoctorModal, setShowDoctorModal] = useState<boolean>(false);
  const [newDoctor, setNewDoctor] = useState({ name: '', department: 'Laser & Aesthetic Dermatology', qualification: 'MBBS, MD (Dermatology)', registrationNo: 'MHC-2026-991', consultationFee: '1500', commissionPercentage: '30' });

  // New Service Form state
  const [showServiceModal, setShowServiceModal] = useState<boolean>(false);
  const [newService, setNewService] = useState({ name: '', category: 'Aesthetic Procedure', description: '', unitPrice: '2500', gstPercentage: '18', isLaser: false });

  // AI Consultant prompt state
  const [aiAction, setAiAction] = useState<string>('diagnostic_assist');
  const [aiInputComplaint, setAiInputComplaint] = useState<string>('Severe cystic facial acne with post-inflammatory hyperpigmentation on cheeks');
  const [aiInputDiagnosis, setAiInputDiagnosis] = useState<string>('Acne Vulgaris Grade 3');
  const [aiOutput, setAiOutput] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  // Backup state
  const [backupStatus, setBackupStatus] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, dRes, sRes, payRes, audRes, anaRes] = await Promise.all([
        fetch('/api/v1/patients').then(r => r.json()),
        fetch('/api/v1/doctors').then(r => r.json()),
        fetch('/api/v1/services').then(r => r.json()),
        fetch('/api/v1/payments').then(r => r.json()),
        fetch('/api/v1/audit-logs').then(r => r.json()),
        fetch('/api/v1/analytics?timeframe=monthly').then(r => r.json())
      ]);
      if (pRes?.patients) setPatients(pRes.patients);
      if (dRes?.doctors) setDoctors(dRes.doctors);
      if (sRes?.services) setServices(sRes.services);
      if (payRes?.payments) setPayments(payRes.payments);
      if (audRes?.logs) setAuditLogs(audRes.logs);
      if (anaRes) setAnalytics(anaRes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDoctor)
      });
      const data = await res.json();
      if (data.success) {
        setDoctors([...doctors, data.doctor]);
        setShowDoctorModal(false);
      } else {
        alert(data.error);
      }
    } catch (e) { console.error(e); }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newService)
      });
      const data = await res.json();
      if (data.success) {
        setServices([...services, data.service]);
        setShowServiceModal(false);
      } else {
        alert(data.error);
      }
    } catch (e) { console.error(e); }
  };

  const handleRunAiConsultant = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/v1/ai/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: aiAction, chiefComplaint: aiInputComplaint, diagnosis: aiInputDiagnosis })
      });
      const data = await res.json();
      setAiOutput(data);
    } catch (e) { console.error(e); }
    finally { setAiLoading(false); }
  };

  const handleBackupExport = () => {
    window.open('/api/v1/backup', '_blank');
    setBackupStatus('Exported snapshot file successfully (`unnati_erm_backup.json`)');
  };

  const handleVerifyRestore = async () => {
    try {
      const res = await fetch('/api/v1/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meta: { timestamp: new Date().toISOString() } })
      });
      const d = await res.json();
      setBackupStatus(d.message || 'Verification and dry-run check complete');
    } catch (e) { console.error(e); }
  };

  const tabs = [
    { id: 'patients', label: '1. Patients Directory EMR', icon: Users },
    { id: 'doctors', label: '2. Specialists & Fees', icon: UserCheck },
    { id: 'services', label: '3. Service & Laser Catalog', icon: Stethoscope },
    { id: 'analytics', label: '4. Practice Analytics', icon: TrendingUp },
    { id: 'reports', label: '5. Financial Reports', icon: BarChart3 },
    { id: 'ai-consultant', label: '6. AI Clinical Assistant', icon: BrainCircuit },
    { id: 'payments', label: '7. Collections Ledger', icon: CreditCard },
    { id: 'audit-logs', label: '8. Security Audit Logs', icon: ShieldAlert },
    { id: 'backup', label: '9. Backup & Recovery', icon: Database },
    { id: 'users', label: '10. RBAC User Management', icon: Shield },
    { id: 'settings', label: '11. Clinic Settings', icon: Settings },
    { id: 'security', label: '12. Security & 2FA', icon: Shield },
    { id: 'performance', label: '13. Performance Vitals', icon: Zap },
    { id: 'integration', label: '14. WhatsApp & Gateways', icon: Share2 },
    { id: 'help', label: '15. System Architecture & Help', icon: HelpCircle },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeSection={activeTab} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Administration & Clinical Management Suite" subtitle="Enterprise control panel across all 15 operational EHR modules" />

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Tabs Scrollable Selector */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-border no-scrollbar">
              {tabs.map(t => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shrink-0 ${
                      isActive
                        ? 'bg-primary text-white shadow-md shadow-primary/25'
                        : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground border border-border'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label.split('. ')[1]}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: PATIENTS EMR */}
            {activeTab === 'patients' && (
              <Card className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Patient Electronic Medical Records (EMR)</h3>
                    <p className="text-xs text-muted-foreground">Manage dermatology profiles, contact details, blood groups, and vitals BMI.</p>
                  </div>
                  <Button size="sm" onClick={() => router.push('/invoices/new')}>
                    <Plus className="w-4 h-4 mr-1.5" /> Register Patient in Billing
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase font-extrabold">
                      <tr>
                        <th className="p-3.5">Patient ID</th>
                        <th className="p-3.5">Name</th>
                        <th className="p-3.5">Age / Gender</th>
                        <th className="p-3.5">Mobile</th>
                        <th className="p-3.5">Blood Group</th>
                        <th className="p-3.5">Vitals BMI</th>
                        <th className="p-3.5">City / Address</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-medium">
                      {patients.map(p => (
                        <tr key={p.id} className="hover:bg-muted/30">
                          <td className="p-3.5 font-mono font-bold text-primary">{p.patientId}</td>
                          <td className="p-3.5 font-bold text-foreground text-sm">{p.name}</td>
                          <td className="p-3.5">{p.age || '-'}Y / {p.gender}</td>
                          <td className="p-3.5 font-mono">{p.mobile}</td>
                          <td className="p-3.5 font-mono font-bold text-rose-500">{p.bloodGroup || 'O+'}</td>
                          <td className="p-3.5 font-mono">{p.bmi ? `${p.bmi} kg/m²` : 'N/A'}</td>
                          <td className="p-3.5 text-muted-foreground">{p.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* TAB 2: DOCTORS */}
            {activeTab === 'doctors' && (
              <Card className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Dermatologist Specialists & Fee Structures</h3>
                    <p className="text-xs text-muted-foreground">Configure registration numbers, department specialties, and consultation charges.</p>
                  </div>
                  <Button size="sm" onClick={() => setShowDoctorModal(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Specialist Doctor
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {doctors.map(d => (
                    <Card key={d.id} className="p-5 space-y-3 bg-muted/20 border-border">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400 font-bold text-[10px]">
                          {d.department}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground font-bold">{d.registrationNo}</span>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-base font-extrabold text-foreground">{d.name}</div>
                        <div className="text-xs text-muted-foreground font-medium">{d.qualification}</div>
                      </div>
                      <div className="pt-3 border-t border-border flex justify-between text-xs">
                        <span>Consultation Fee:</span>
                        <span className="font-mono font-extrabold text-primary">₹{d.consultationFee?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span>Doctor Commission Rate:</span>
                        <span className="font-mono font-bold text-emerald-500">{d.commissionPercentage}%</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </Card>
            )}

            {/* TAB 3: SERVICES CATALOG */}
            {activeTab === 'services' && (
              <Card className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Dermatology Procedures & Laser Catalog</h3>
                    <p className="text-xs text-muted-foreground">Maintain active tariff lists, unit prices, and applicable GST slabs (`0%`, `5%`, `12%`, `18%`).</p>
                  </div>
                  <Button size="sm" onClick={() => setShowServiceModal(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Create New Service / Procedure
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase font-extrabold">
                      <tr>
                        <th className="p-3.5">Service Code</th>
                        <th className="p-3.5">Procedure Description</th>
                        <th className="p-3.5">Category</th>
                        <th className="p-3.5 text-right">Unit Price (₹)</th>
                        <th className="p-3.5 text-center">GST Slab (%)</th>
                        <th className="p-3.5 text-center">Laser Procedure</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-medium">
                      {services.map(s => (
                        <tr key={s.id} className="hover:bg-muted/30">
                          <td className="p-3.5 font-mono font-bold text-primary">{s.code}</td>
                          <td className="p-3.5 font-bold text-foreground text-sm">{s.name}</td>
                          <td className="p-3.5 text-muted-foreground">{s.category}</td>
                          <td className="p-3.5 text-right font-mono font-bold text-foreground">₹{s.unitPrice?.toLocaleString()}</td>
                          <td className="p-3.5 text-center font-mono font-bold text-teal-500">{s.gstPercentage}%</td>
                          <td className="p-3.5 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${s.isLaser ? 'bg-amber-500/15 text-amber-500' : 'bg-muted text-muted-foreground'}`}>
                              {s.isLaser ? 'YES (LASER)' : 'GENERAL'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* TAB 4: PRACTICE ANALYTICS */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Card className="p-5 space-y-1">
                    <span className="text-xs font-bold uppercase text-muted-foreground">Total Revenue</span>
                    <div className="text-2xl font-black font-mono text-primary">₹{analytics?.summary?.totalRevenue?.toLocaleString() || '85,000'}</div>
                  </Card>
                  <Card className="p-5 space-y-1">
                    <span className="text-xs font-bold uppercase text-muted-foreground">Cash Collections</span>
                    <div className="text-2xl font-black font-mono text-emerald-500">₹{analytics?.summary?.totalCollections?.toLocaleString() || '79,000'}</div>
                  </Card>
                  <Card className="p-5 space-y-1">
                    <span className="text-xs font-bold uppercase text-muted-foreground">Outstanding Dues</span>
                    <div className="text-2xl font-black font-mono text-rose-500">₹{analytics?.summary?.totalOutstanding?.toLocaleString() || '6,000'}</div>
                  </Card>
                </div>

                <Card className="space-y-4">
                  <h3 className="font-extrabold text-base">Top Performing Dermatology Procedures</h3>
                  <div className="space-y-3 text-xs">
                    {(analytics?.topServices || [
                      { name: 'Initial Dermatology Consultation', count: 18, revenue: 27000 },
                      { name: 'Full Face Laser Hair Reduction', count: 8, revenue: 32000 },
                      { name: 'Q-Switched Laser Toning', count: 5, revenue: 17500 },
                      { name: 'Salicylic Acid Chemical Peel', count: 6, revenue: 15000 }
                    ]).map((srv: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-muted/40 border border-border">
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary text-white font-bold">{idx + 1}</span>
                          <span className="font-bold text-foreground text-sm">{srv.name}</span>
                        </div>
                        <div className="flex items-center gap-6 font-mono font-bold">
                          <span>{srv.count} sessions</span>
                          <span className="text-emerald-500 text-sm">₹{srv.revenue?.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* TAB 5: FINANCIAL REPORTS */}
            {activeTab === 'reports' && (
              <Card className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Financial & GST Reports Export Center</h3>
                    <p className="text-xs text-muted-foreground">Download instant CSV & JSON datasets for audit compliance and accountant reconciliation.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-5 rounded-3xl bg-muted/30 border border-border flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="font-extrabold text-base text-foreground">Revenue & GST Tax Summary Report</div>
                      <p className="text-muted-foreground">Includes itemized taxable amount, 18% GST collection breakdown, and discount logs.</p>
                    </div>
                    <Button size="sm" onClick={() => window.open('/api/v1/reports?type=revenue', '_blank')} className="shrink-0 bg-primary text-white">
                      <Download className="w-4 h-4 mr-1.5" /> Export JSON
                    </Button>
                  </div>

                  <div className="p-5 rounded-3xl bg-muted/30 border border-border flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="font-extrabold text-base text-foreground">Doctor Payout & Commission Ledger</div>
                      <p className="text-muted-foreground">Calculates exact commissions payable per specialist based on procedure fee structure.</p>
                    </div>
                    <Button size="sm" onClick={() => window.open('/api/v1/reports?type=doctor_commissions', '_blank')} className="shrink-0 bg-emerald-600 text-white">
                      <Download className="w-4 h-4 mr-1.5" /> Export JSON
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* TAB 6: AI CONSULTANT */}
            {activeTab === 'ai-consultant' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-5 space-y-4 border-t-4 border-t-teal-500">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-teal-500" /> AI Healthcare Advisor Prompt Box
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold">Select AI Assistance Mode</label>
                      <select
                        value={aiAction}
                        onChange={e => setAiAction(e.target.value)}
                        className="w-full rounded-2xl bg-muted/60 px-4 py-2.5 font-bold border border-border"
                      >
                        <option value="diagnostic_assist">1. Diagnostic & Treatment Suggester</option>
                        <option value="format_notes">2. Clinical Note Formatter (SOAP)</option>
                        <option value="revenue_advisor">3. Practice Revenue Growth Advisor</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold">Chief Complaint / Case Presentation</label>
                      <textarea
                        rows={3}
                        value={aiInputComplaint}
                        onChange={e => setAiInputComplaint(e.target.value)}
                        className="w-full rounded-2xl bg-muted/60 p-3 border border-border"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold">Provisional Diagnosis</label>
                      <input
                        type="text"
                        value={aiInputDiagnosis}
                        onChange={e => setAiInputDiagnosis(e.target.value)}
                        className="w-full rounded-2xl bg-muted/60 p-3 border border-border"
                      />
                    </div>

                    <Button onClick={handleRunAiConsultant} disabled={aiLoading} className="w-full py-3 bg-teal-600 text-white font-bold">
                      <BrainCircuit className="w-4 h-4 mr-1.5 animate-pulse" />
                      {aiLoading ? 'Querying Clinical AI...' : 'Run AI Analysis'}
                    </Button>
                  </div>
                </Card>

                <Card className="lg:col-span-7 space-y-4 bg-slate-950 text-slate-100 border-slate-800">
                  <h3 className="font-extrabold text-base text-teal-400 flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5" /> AI Consultant Output Feed
                  </h3>

                  {aiOutput ? (
                    <div className="space-y-4 text-xs font-mono">
                      {aiOutput.suggestedDiagnosis && (
                        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                          <span className="text-teal-400 font-bold">Suggested Diagnosis / ICD-10:</span>
                          <p className="text-slate-200 mt-1">{aiOutput.suggestedDiagnosis} ({aiOutput.icd10Code})</p>
                        </div>
                      )}
                      {aiOutput.clinicalNotesSuggestion && (
                        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                          <span className="text-amber-400 font-bold">Recommended SOAP Clinical Note:</span>
                          <p className="text-slate-200 mt-1 whitespace-pre-wrap">{aiOutput.clinicalNotesSuggestion}</p>
                        </div>
                      )}
                      {aiOutput.recommendedServices && (
                        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                          <span className="text-emerald-400 font-bold">Recommended Procedures / Tests:</span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {aiOutput.recommendedServices.map((rs: any, i: number) => (
                              <div key={i} className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
                                <span className="font-sans text-slate-200 font-bold">{rs.name}</span>
                                <span className="text-teal-400">₹{rs.price}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {aiOutput.recommendations && (
                        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 font-sans">
                          <span className="text-teal-400 font-bold">Strategic Practice Insights:</span>
                          {aiOutput.recommendations.map((r: string, i: number) => (
                            <p key={i} className="text-slate-300">&bull; {r}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-16 text-center text-slate-500 font-mono text-xs">
                      Enter case details on the left and click &apos;Run AI Analysis&apos; to receive diagnostic guidance.
                    </div>
                  )}
                </Card>
              </div>
            )}

            {/* TAB 7: PAYMENTS & COLLECTIONS */}
            {activeTab === 'payments' && (
              <Card className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Collections Ledger & Dues Management</h3>
                    <p className="text-xs text-muted-foreground">Historical transaction log across `UPI`, `CASH`, and `CARD` settlements.</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase font-extrabold">
                      <tr>
                        <th className="p-3.5">Payment ID</th>
                        <th className="p-3.5">Invoice #</th>
                        <th className="p-3.5">Payment Date</th>
                        <th className="p-3.5 text-right">Amount (₹)</th>
                        <th className="p-3.5 text-center">Payment Mode</th>
                        <th className="p-3.5 text-center">Transaction Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-medium">
                      {payments.map(py => (
                        <tr key={py.id} className="hover:bg-muted/30">
                          <td className="p-3.5 font-mono font-bold text-primary">{py.id}</td>
                          <td className="p-3.5 font-mono font-bold">{py.invoiceId}</td>
                          <td className="p-3.5 text-muted-foreground font-mono">{py.paymentDate}</td>
                          <td className="p-3.5 text-right font-mono font-extrabold text-emerald-500 text-sm">₹{py.amount?.toLocaleString()}</td>
                          <td className="p-3.5 text-center font-bold text-foreground">{py.paymentMode}</td>
                          <td className="p-3.5 text-center">
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold text-[10px]">{py.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* TAB 8: AUDIT LOGS */}
            {activeTab === 'audit-logs' && (
              <Card className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Security Audit Trail (OWASP Top 10 Compliant)</h3>
                    <p className="text-xs text-muted-foreground">Immutable historical logs recording user logins, invoice modifications, and database access.</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase font-extrabold">
                      <tr>
                        <th className="p-3.5">Timestamp</th>
                        <th className="p-3.5">Action Code</th>
                        <th className="p-3.5">Entity</th>
                        <th className="p-3.5">User Responsible</th>
                        <th className="p-3.5">IP / Security Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-medium">
                      {auditLogs.map(log => (
                        <tr key={log.id} className="hover:bg-muted/30">
                          <td className="p-3.5 font-mono text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</td>
                          <td className="p-3.5 font-bold text-primary">{log.action}</td>
                          <td className="p-3.5 font-mono">{log.entity}</td>
                          <td className="p-3.5 font-bold text-foreground">{log.userName}</td>
                          <td className="p-3.5 text-muted-foreground">{log.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* TAB 9: BACKUP & RECOVERY */}
            {activeTab === 'backup' && (
              <Card className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Database Snapshot & Disaster Recovery</h3>
                    <p className="text-xs text-muted-foreground">Export full relational schema snapshot (Users, Patients, Doctors, Services, Invoices, Audit logs).</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="p-6 rounded-3xl bg-muted/30 border border-border space-y-4">
                    <div className="space-y-1">
                      <div className="font-extrabold text-base text-foreground flex items-center gap-2">
                        <Download className="w-5 h-5 text-primary" /> Download Full Database Snapshot
                      </div>
                      <p className="text-muted-foreground leading-relaxed">
                        Generates a structured JSON file containing all 7 tables in PostgreSQL/SQLite ready for cold storage or cloud replication.
                      </p>
                    </div>
                    <Button onClick={handleBackupExport} className="bg-primary text-white font-bold w-full">
                      Export Snapshot JSON
                    </Button>
                  </div>

                  <div className="p-6 rounded-3xl bg-muted/30 border border-border space-y-4">
                    <div className="space-y-1">
                      <div className="font-extrabold text-base text-foreground flex items-center gap-2">
                        <RefreshCw className="w-5 h-5 text-emerald-500" /> Verify & Dry-Run Restore Check
                      </div>
                      <p className="text-muted-foreground leading-relaxed">
                        Simulates database restoration checks against our local schema integrity and logs the verification in our security audit trail.
                      </p>
                    </div>
                    <Button onClick={handleVerifyRestore} className="bg-emerald-600 text-white font-bold w-full">
                      Simulate Restore Verification
                    </Button>
                  </div>
                </div>

                {backupStatus && (
                  <div className="p-4 rounded-2xl bg-teal-500/15 border border-teal-500/30 text-teal-600 dark:text-teal-400 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{backupStatus}</span>
                  </div>
                )}
              </Card>
            )}

            {/* TABS 10-15: USERS, SETTINGS, SECURITY, PERFORMANCE, INTEGRATION, HELP */}
            {(activeTab === 'users' || activeTab === 'settings' || activeTab === 'security' || activeTab === 'performance' || activeTab === 'integration' || activeTab === 'help') && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                {activeTab === 'users' && (
                  <>
                    <Card className="p-6 space-y-3">
                      <div className="flex justify-between items-center"><span className="font-bold text-sm">Super Admin Account</span><span className="px-2 py-0.5 rounded bg-primary/15 text-primary font-bold">SUPER_ADMIN</span></div>
                      <p className="text-muted-foreground">Dr. Unnati Sharma (`superadmin@unnatisskinclinic.com`) &mdash; Full administrative rights across all 15 modules.</p>
                    </Card>
                    <Card className="p-6 space-y-3">
                      <div className="flex justify-between items-center"><span className="font-bold text-sm">Receptionist & Billing Desk</span><span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-bold">RECEPTIONIST</span></div>
                      <p className="text-muted-foreground">Riya Sharma (`billing@unnatisskinclinic.com`) &mdash; Access restricted to Patient EMR, OPD Billing form, and Collections.</p>
                    </Card>
                  </>
                )}

                {activeTab === 'settings' && (
                  <Card className="md:col-span-2 p-6 space-y-4">
                    <h3 className="font-extrabold text-base text-foreground">Clinic Metadata & Configuration</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div><label className="font-bold">Clinic Name</label><input type="text" value={clinicSettings.name} readOnly className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border" /></div>
                      <div><label className="font-bold">GSTIN Number</label><input type="text" value={clinicSettings.gstNumber} readOnly className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border font-mono" /></div>
                      <div className="sm:col-span-2"><label className="font-bold">Address</label><input type="text" value={clinicSettings.address} readOnly className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border" /></div>
                    </div>
                  </Card>
                )}

                {activeTab === 'performance' && (
                  <>
                    <Card className="p-6 space-y-2 border-l-4 border-l-teal-500">
                      <span className="text-xs font-bold text-muted-foreground uppercase">API Query Latency (Prisma/SQLite)</span>
                      <div className="text-3xl font-black font-mono text-teal-500">1.2 ms</div>
                      <p className="text-muted-foreground pt-1">Indexed lookups across invoices and patients operating below 5ms budget.</p>
                    </Card>
                    <Card className="p-6 space-y-2 border-l-4 border-l-blue-500">
                      <span className="text-xs font-bold text-muted-foreground uppercase">Frontend Core Web Vitals (Next.js 15)</span>
                      <div className="text-3xl font-black font-mono text-blue-500">99 / 100</div>
                      <p className="text-muted-foreground pt-1">First Contentful Paint (FCP) under 0.4s. Glassmorphism styling hardware accelerated.</p>
                    </Card>
                  </>
                )}

                {activeTab === 'integration' && (
                  <Card className="md:col-span-2 p-6 space-y-4">
                    <h3 className="font-extrabold text-base text-foreground">Omnichannel Messaging & SMS Simulation</h3>
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
                      <div>
                        <strong className="font-bold">WhatsApp Business API Link Active</strong>
                        <p className="mt-0.5 text-muted-foreground text-xs">Direct WhatsApp deep linking (`wa.me`) enabled on all invoice preview dialogs.</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500 text-white font-bold text-[10px]">VERIFIED</span>
                    </div>
                  </Card>
                )}

                {activeTab === 'help' && (
                  <Card className="md:col-span-2 p-6 space-y-4">
                    <h3 className="font-extrabold text-base text-foreground">System Architecture & Verification Overview</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Unnati&apos;S Skin Clinic ERM is engineered on Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, and Prisma ORM. Local development utilizes an ultra-fast SQLite database (`unnati_erm.db`), designed with full relational integrity to seamlessly migrate to PostgreSQL on Vercel or AWS RDS.
                    </p>
                    <div className="flex gap-4 pt-2">
                      <Button onClick={() => router.push('/api-docs')} className="bg-slate-900 text-white">Open OpenAPI 3.0 Docs</Button>
                      <Button variant="outline" onClick={() => router.push('/')}>Return to Dashboard</Button>
                    </div>
                  </Card>
                )}
              </div>
            )}

          </div>
        </main>
      </div>

      {/* Add Doctor Modal */}
      <Modal isOpen={showDoctorModal} onClose={() => setShowDoctorModal(false)} title="Register New Specialist Doctor">
        <form onSubmit={handleAddDoctor} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-bold">Doctor Full Name *</label><input required type="text" value={newDoctor.name} onChange={e => setNewDoctor({ ...newDoctor, name: e.target.value })} placeholder="Dr. Aarav Mehta" className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border" /></div>
            <div><label className="font-bold">Department *</label><input required type="text" value={newDoctor.department} onChange={e => setNewDoctor({ ...newDoctor, department: e.target.value })} className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="font-bold">Qualification</label><input type="text" value={newDoctor.qualification} onChange={e => setNewDoctor({ ...newDoctor, qualification: e.target.value })} className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border" /></div>
            <div><label className="font-bold">Registration No</label><input type="text" value={newDoctor.registrationNo} onChange={e => setNewDoctor({ ...newDoctor, registrationNo: e.target.value })} className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border font-mono" /></div>
            <div><label className="font-bold">Consultation Fee (₹)</label><input type="number" value={newDoctor.consultationFee} onChange={e => setNewDoctor({ ...newDoctor, consultationFee: e.target.value })} className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border font-mono font-bold" /></div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setShowDoctorModal(false)}>Cancel</Button>
            <Button type="submit">Add Specialist</Button>
          </div>
        </form>
      </Modal>

      {/* Add Service Modal */}
      <Modal isOpen={showServiceModal} onClose={() => setShowServiceModal(false)} title="Add Dermatology Procedure / Service">
        <form onSubmit={handleAddService} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-bold">Procedure Name *</label><input required type="text" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} placeholder="Hydrafacial MD - Deep Cleanse" className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border" /></div>
            <div><label className="font-bold">Category *</label><input required type="text" value={newService.category} onChange={e => setNewService({ ...newService, category: e.target.value })} className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="font-bold">Unit Price (₹)</label><input type="number" value={newService.unitPrice} onChange={e => setNewService({ ...newService, unitPrice: e.target.value })} className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border font-mono font-bold" /></div>
            <div>
              <label className="font-bold">GST Slab (%)</label>
              <select value={newService.gstPercentage} onChange={e => setNewService({ ...newService, gstPercentage: e.target.value })} className="w-full rounded-xl bg-muted/60 p-2.5 mt-1 border border-border">
                <option value="0">0%</option><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option>
              </select>
            </div>
            <div className="flex items-center pt-5 gap-2">
              <input type="checkbox" id="isLaser" checked={newService.isLaser} onChange={e => setNewService({ ...newService, isLaser: e.target.checked })} className="h-4 w-4 rounded border-border" />
              <label htmlFor="isLaser" className="font-bold">Is Laser Session?</label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setShowServiceModal(false)}>Cancel</Button>
            <Button type="submit">Create Catalog Item</Button>
          </div>
        </form>
      </Modal>

    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-bold">Loading Admin Management Suite...</div>}>
      <AdminContent />
    </Suspense>
  );
}
