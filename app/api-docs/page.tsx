'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/ui/Navbar';
import Sidebar from '@/components/ui/Sidebar';
import { FileText, Download, CheckCircle, ArrowRight, Shield, Database, Terminal } from 'lucide-react';

export default function ApiDocsPage() {
  const [spec, setSpec] = useState<any>(null);
  const [activePath, setActivePath] = useState<string>('/invoices');

  useEffect(() => {
    fetch('/api/v1/openapi')
      .then(r => r.json())
      .then(setSpec)
      .catch(console.error);
  }, []);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeSection="api-docs" />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="RESTful API Specification (OpenAPI 3.0)" subtitle="Enterprise developer documentation & endpoint testing suite" />
        
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-900/40 via-slate-900/60 to-slate-900/80 border border-teal-500/20 p-8 text-white shadow-xl">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold uppercase tracking-wider">
                    <Shield className="w-3.5 h-3.5" /> Enterprise Grade OpenAPI v3.0.3
                  </div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-white">
                    Unnati&apos;S Skin Clinic ERM &mdash; Developer API Reference
                  </h1>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Integrate, automate, and extend clinic workflows using our high-throughput REST endpoints. Protected via JWT authentication, rate limiting, and comprehensive OWASP Top 10 security validation.
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  <a
                    href="/api/v1/openapi"
                    target="_blank"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition shadow-lg shadow-teal-600/30"
                  >
                    <Download className="w-4 h-4" /> Download openapi.json
                  </a>
                </div>
              </div>
            </div>

            {/* Endpoints Explorer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Paths Navigation */}
              <div className="lg:col-span-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-2">Available Endpoints</h3>
                <div className="space-y-1">
                  {spec && Object.keys(spec.paths).map((path) => {
                    const methods = Object.keys(spec.paths[path]);
                    return (
                      <button
                        key={path}
                        onClick={() => setActivePath(path)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition ${
                          activePath === path
                            ? 'bg-primary/10 border-primary text-primary font-semibold'
                            : 'bg-card border-border text-foreground hover:bg-muted/50'
                        }`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <span className="font-mono text-sm font-bold">{path}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {methods.map(m => (
                            <span
                              key={m}
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                m === 'get' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                m === 'post' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                                m === 'put' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                              }`}
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Endpoint Detail & Code Snippet */}
              <div className="lg:col-span-8 space-y-6">
                {spec && spec.paths[activePath] ? (
                  Object.entries(spec.paths[activePath]).map(([method, details]: [string, any]) => (
                    <div key={method} className="bg-card border border-border rounded-3xl overflow-hidden shadow-glass-sm">
                      <div className="px-6 py-5 border-b border-border bg-muted/30 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
                            method === 'get' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            method === 'post' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                            method === 'put' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                            'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {method}
                          </span>
                          <span className="font-mono text-base font-bold text-foreground">/api/v1{activePath}</span>
                        </div>
                        <span className="text-xs text-muted-foreground font-medium">{details.summary}</span>
                      </div>

                      <div className="p-6 space-y-6">
                        {details.description && (
                          <p className="text-sm text-muted-foreground">{details.description}</p>
                        )}

                        {/* Query / Request Parameters */}
                        {details.parameters && details.parameters.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Parameters</h4>
                            <div className="overflow-x-auto rounded-xl border border-border">
                              <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                                  <tr>
                                    <th className="p-3">Name</th>
                                    <th className="p-3">In</th>
                                    <th className="p-3">Type</th>
                                    <th className="p-3">Description</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border font-mono text-xs">
                                  {details.parameters.map((p: any) => (
                                    <tr key={p.name}>
                                      <td className="p-3 font-bold text-primary">{p.name}</td>
                                      <td className="p-3 text-muted-foreground">{p.in}</td>
                                      <td className="p-3 text-amber-400">{p.schema?.type || 'string'}</td>
                                      <td className="p-3 font-sans text-foreground">{p.description || 'Query filter parameter'}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Request Body Snippet */}
                        {details.requestBody && (
                          <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Sample Request Body (JSON)</h4>
                            <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-teal-300 font-mono text-xs overflow-x-auto">
                              {JSON.stringify(details.requestBody.content?.['application/json']?.schema?.properties || { sample: "payload" }, null, 2)}
                            </pre>
                          </div>
                        )}

                        {/* Simulated cURL Example */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-primary" /> cURL Command Example
                          </h4>
                          <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs overflow-x-auto">
                            {`curl -X ${method.toUpperCase()} "http://localhost:3000/api/v1${activePath}" \\
  -H "Authorization: Bearer jwt_enterprise_token_super_admin" \\
  -H "Content-Type: application/json"${method === 'post' || method === 'put' ? ' \\\n  -d \'{"action":"example","data":true}\'' : ''}`}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center rounded-3xl border border-border bg-card">
                    <Database className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
                    <p className="text-muted-foreground font-medium">Select an endpoint from the left navigation to inspect properties</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
