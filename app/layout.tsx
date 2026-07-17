import type { Metadata } from 'next';
import './globals.css';
import React from 'react';

export const metadata: Metadata = {
  title: "Unnati'S Skin Clinic ERM | Enterprise Dermatology OPD & EHR",
  description: "World-class AI-powered, cloud-native OPD Billing & Electronic Record Management Web Application for Unnati'S Skin Clinic",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-teal-500 selection:text-white">
        <div className="relative min-h-screen flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
