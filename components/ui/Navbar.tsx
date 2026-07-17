'use client';

import React, { useState } from 'react';
import { Search, Bell, Sun, Moon, Sparkles, ShieldCheck, User, LogOut } from 'lucide-react';

interface NavbarProps {
  title?: string;
  subtitle?: string;
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
}

export default function Navbar({
  title = "Unnati'S Skin Clinic ERM",
  subtitle = "Enterprise OPD & Electronic Medical Record Management",
  onSearch,
  searchPlaceholder = "Search patient ID, invoice #, doctor or mobile..."
}: NavbarProps) {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (onSearch) onSearch(val);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-border transition-all duration-300">
      <div className="flex h-20 items-center justify-between px-6 lg:px-8">
        
        {/* Title & Clinical Badge */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg lg:text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
              {title}
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-600 dark:text-teal-400 border border-teal-500/30">
                <Sparkles className="w-3 h-3" /> AI-Powered v1.0
              </span>
            </h1>
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground hidden sm:block font-medium">{subtitle}</p>
          )}
        </div>

        {/* Global Search Box */}
        {onSearch && (
          <div className="hidden md:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder={searchPlaceholder}
                aria-label="Global search bar"
                className="w-full rounded-2xl bg-muted/60 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:bg-card transition"
              />
            </div>
          </div>
        )}

        {/* Action Controls & Role Indicator */}
        <div className="flex items-center gap-3">
          
          {/* Security / RBAC Badge */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-card border border-border text-xs font-semibold text-foreground shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Role: <strong className="text-primary font-extrabold">SUPER ADMIN</strong></span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Dark/Light Mode"
            className="p-2.5 rounded-2xl bg-muted/60 hover:bg-muted border border-border text-foreground transition"
            title="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Notifications Ticker Drawer Button */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              aria-label="View notifications"
              className="relative p-2.5 rounded-2xl bg-muted/60 hover:bg-muted border border-border text-foreground transition"
            >
              <Bell className="w-4 h-4 text-primary" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white">
                3
              </span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 rounded-3xl bg-card border border-border p-4 shadow-glass-lg z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between border-b border-border pb-2.5 mb-3">
                  <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-primary" /> Clinic Alerts & Audit Notice
                  </span>
                  <span className="text-[10px] text-teal-400 font-semibold cursor-pointer">Mark all read</span>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-muted/50 border border-border">
                    <p className="font-bold text-foreground">Pending Balance Follow-up</p>
                    <p className="text-muted-foreground mt-0.5">Patient Rohan Gupta has ₹3,500 due from PRP session on July 17.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-muted/50 border border-border">
                    <p className="font-bold text-foreground">AI Revenue Alert</p>
                    <p className="text-muted-foreground mt-0.5">Laser Hair Reduction inquiries up 32% this week. Consider promoting full-body packages.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-muted/50 border border-border">
                    <p className="font-bold text-foreground">Daily Automatic Backup</p>
                    <p className="text-muted-foreground mt-0.5">Completed successfully at 04:00 AM without errors.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar */}
          <div className="flex items-center gap-2 pl-2 border-l border-border">
            <div className="h-9 w-9 rounded-2xl bg-gradient-to-tr from-teal-600 to-teal-400 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-teal-500/20">
              US
            </div>
            <div className="hidden md:flex flex-col">
              <span className="text-xs font-bold text-foreground">Dr. Unnati Sharma</span>
              <span className="text-[10px] text-muted-foreground">Chief Dermatologist</span>
            </div>
          </div>

        </div>

      </div>
    </header>
  );
}
