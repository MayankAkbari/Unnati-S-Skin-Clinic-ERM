'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Users,
  UserCheck,
  Stethoscope,
  CreditCard,
  BarChart3,
  TrendingUp,
  BrainCircuit,
  ShieldAlert,
  Database,
  Code2,
  Settings,
  HelpCircle,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  activeSection?: string;
}

export default function Sidebar({ activeSection = 'dashboard' }: SidebarProps) {
  const menuGroups = [
    {
      label: "Primary Workflows",
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/' },
        { id: 'invoices', label: 'View Invoices', icon: FileText, href: '/invoices' },
        { id: 'new-invoice', label: 'New Invoice (OPD)', icon: PlusCircle, href: '/invoices/new', highlight: true },
      ]
    },
    {
      label: "Clinical & EHR Modules",
      items: [
        { id: 'patients', label: 'Patient Directory EMR', icon: Users, href: '/admin?section=patients' },
        { id: 'doctors', label: 'Doctor Specialists', icon: UserCheck, href: '/admin?section=doctors' },
        { id: 'services', label: 'Dermatology Services', icon: Stethoscope, href: '/admin?section=services' },
      ]
    },
    {
      label: "Enterprise Analytics & AI",
      items: [
        { id: 'analytics', label: 'Practice Analytics', icon: TrendingUp, href: '/admin?section=analytics' },
        { id: 'reports', label: 'Financial Reports', icon: BarChart3, href: '/admin?section=reports' },
        { id: 'ai-consultant', label: 'AI Healthcare Advisor', icon: BrainCircuit, href: '/admin?section=ai-consultant' },
        { id: 'payments', label: 'Collections Ledger', icon: CreditCard, href: '/admin?section=payments' },
      ]
    },
    {
      label: "Security & DevOps",
      items: [
        { id: 'users', label: 'Users & RBAC Access', icon: ShieldAlert, href: '/admin?section=users' },
        { id: 'audit-logs', label: 'Security Audit Trails', icon: ShieldAlert, href: '/admin?section=audit-logs' },
        { id: 'backup', label: 'Backup & Recovery', icon: Database, href: '/admin?section=backup' },
        { id: 'api-docs', label: 'OpenAPI Specification', icon: Code2, href: '/api-docs' },
        { id: 'settings', label: 'Clinic Settings', icon: Settings, href: '/admin?section=settings' },
      ]
    }
  ];

  return (
    <aside aria-label="Sidebar navigation" className="no-print hidden lg:flex flex-col w-72 shrink-0 border-r border-border bg-card/60 backdrop-blur-xl h-screen sticky top-0 transition-all duration-300">
      
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-teal-500/25">
            U
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-foreground leading-tight">Unnati&apos;S Clinic</span>
            <span className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">Dermatology ERM v1.0</span>
          </div>
        </Link>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="space-y-1.5">
            <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/80 px-3 py-1">
              {group.label}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`group flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-primary text-white shadow-md shadow-primary/25 font-bold'
                        : item.highlight
                        ? 'bg-teal-500/15 text-teal-600 dark:text-teal-300 border border-teal-500/30 hover:bg-teal-500/25 font-semibold'
                        : 'text-foreground hover:bg-muted/70 hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.highlight ? 'text-teal-500' : 'text-muted-foreground group-hover:text-foreground'}`} />
                      <span>{item.label}</span>
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Support Info */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="p-3.5 rounded-2xl bg-card border border-border text-xs space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-bold text-foreground">Clinic Status</span>
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <p className="text-muted-foreground text-[11px] leading-relaxed">
            PostgreSQL Schema Synced. HIPAA & OWASP Top 10 Compliant.
          </p>
        </div>
      </div>

    </aside>
  );
}
