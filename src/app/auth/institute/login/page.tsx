"use client";

import { loginInstitute } from "@/app/actions/auth";
import Link from "next/link";
import { useState } from "react";
import { Loader2, Building2, ShieldCheck, Users, TrendingUp, BrainCircuit } from "lucide-react";

const STATS = [
  { icon: Users,       color: "#818cf8", label: "Students monitored",      value: "50K+" },
  { icon: ShieldCheck, color: "#34d399", label: "Privacy compliance",      value: "100%" },
  { icon: TrendingUp,  color: "#fbbf24", label: "Risk alerts generated",  value: "12,450" },
  { icon: BrainCircuit,color: "#c084fc", label: "AI analysis accuracy",   value: "94.2%" },
];

export default function InstituteLogin() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    const res = await loginInstitute(formData);
    if (res?.error) { setError(res.error); setLoading(false); }
  }

  return (
    <div className="auth-layout">
      {/* ── Brand panel ── */}
      <div className="auth-brand">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="grid-overlay" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-sm">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="logo-icon"><BrainCircuit className="w-6 h-6 text-white" /></div>
            <span className="text-xl font-bold text-white">Synapse <span className="gradient-text">AI</span></span>
          </div>

          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mb-6" style={{ boxShadow: "0 0 30px rgba(79,70,229,0.55)" }}>
            <Building2 className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-3xl font-extrabold text-white mb-3 leading-tight">
            Protect Students,<br />At Scale
          </h2>
          <p className="text-white/55 text-sm leading-relaxed mb-10">
            AI-powered risk detection, privacy-first alerts, and real-time wellness dashboards for your entire institute.
          </p>

          <div className="w-full space-y-3">
            {STATS.map(s => (
              <div key={s.label} className="auth-stat-pill justify-between w-full">
                <div className="flex items-center gap-2">
                  <s.icon className="w-4 h-4" style={{ color: s.color }} />
                  <span>{s.label}</span>
                </div>
                <span className="font-bold text-white">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Form panel ── */}
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <div className="mb-7 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-50 mb-4">
              <Building2 className="w-6 h-6 text-indigo-600" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Institute Login</h1>
            <p className="text-sm text-muted-foreground mt-1">Access your admin dashboard</p>
          </div>

          {error && <div className="auth-error mb-5">{error}</div>}

          <form action={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Institute Email</label>
              <input id="inst-email" type="email" name="email" required
                className="auth-input" placeholder="admin@institute.edu" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Password</label>
              <input id="inst-password" type="password" name="password" required
                className="auth-input" placeholder="••••••••" />
            </div>
            <button id="inst-login-btn" type="submit" disabled={loading} className="auth-btn institute mt-2">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In to Admin Panel"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New institute?{" "}
            <Link href="/auth/institute/register" className="text-indigo-600 font-semibold hover:underline">
              Register Here
            </Link>
          </p>

          <div className="mt-6 pt-5 border-t border-border text-center">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              ← Back to portal selection
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
