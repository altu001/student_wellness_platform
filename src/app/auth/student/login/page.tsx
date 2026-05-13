"use client";

import { loginStudent } from "@/app/actions/auth";
import Link from "next/link";
import { useState } from "react";
import { Loader2, GraduationCap, Brain, Activity, Moon, Zap, BrainCircuit } from "lucide-react";

const STATS = [
  { icon: Brain,      color: "#818cf8", label: "AI insights generated today", value: "2,847" },
  { icon: Activity,   color: "#34d399", label: "Focus sessions tracked",       value: "14,302" },
  { icon: Moon,       color: "#c084fc", label: "Sleep patterns monitored",     value: "98.7%" },
  { icon: Zap,        color: "#fbbf24", label: "Avg peak focus time",          value: "10:11 AM" },
];

export default function StudentLogin() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    const res = await loginStudent(formData);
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

          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-sky-600 flex items-center justify-center mb-6" style={{ boxShadow: "0 0 30px rgba(14,165,233,0.5)" }}>
            <GraduationCap className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-3xl font-extrabold text-white mb-3 leading-tight">
            Your Wellness,<br />Your Data
          </h2>
          <p className="text-white/55 text-sm leading-relaxed mb-10">
            Track focus, sleep, burnout risk, and academic trends — all privacy-first, all yours.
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
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-cyan-50 mb-4">
              <GraduationCap className="w-6 h-6 text-cyan-600" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Student Login</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to your wellness dashboard</p>
          </div>

          {error && <div className="auth-error mb-5">{error}</div>}

          <form action={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">College Email</label>
              <input id="student-email" type="email" name="email" required
                className="auth-input" placeholder="you@university.edu" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Password</label>
              <input id="student-password" type="password" name="password" required
                className="auth-input" placeholder="••••••••" />
            </div>
            <button id="student-login-btn" type="submit" disabled={loading} className="auth-btn mt-2" style={{ background: "linear-gradient(135deg,#0ea5e9,#06b6d4)", boxShadow: "0 4px 16px rgba(14,165,233,0.35)" }}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In to Dashboard"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/auth/student/register" className="text-cyan-600 font-semibold hover:underline">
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
