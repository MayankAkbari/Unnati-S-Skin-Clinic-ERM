'use client';

import React from 'react';
import Navbar from '@/components/ui/Navbar';
import Sidebar from '@/components/ui/Sidebar';
import OpdBillingForm from '@/components/billing/OpdBillingForm';

export default function NewInvoicePage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeSection="new-invoice" />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="OPD Billing & Prescription Form" subtitle="Issue instantaneous GST compliant dermatology invoices" />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <OpdBillingForm />
          </div>
        </main>
      </div>
    </div>
  );
}
