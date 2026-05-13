import Link from "next/link";
import { Building2, GraduationCap, BrainCircuit, Sparkles, ShieldCheck, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="synapse-landing min-h-screen flex flex-col items-center justify-center relative overflow-hidden p-6">
      {/* Animated background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Grid overlay */}
      <div className="grid-overlay" />

      {/* Logo */}
      <div className="relative z-10 flex items-center gap-3 mb-12">
        <div className="logo-icon">
          <BrainCircuit className="w-7 h-7 text-white" />
        </div>
        <span className="text-2xl font-bold text-white tracking-tight">Synapse <span className="gradient-text">AI</span></span>
      </div>

      {/* Headline */}
      <div className="relative z-10 text-center mb-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-medium mb-6 backdrop-blur-sm">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> AI-Powered Student Wellness Platform
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-tight mb-4">
          Student Wellness,<br /><span className="gradient-text">Reimagined</span>
        </h1>
        <p className="text-lg text-white/60 max-w-xl mx-auto">
          Privacy-first AI that monitors burnout risk, sleep patterns, and productivity — giving institutes the insights they need without compromising student data.
        </p>
      </div>

      {/* Stats row */}
      <div className="relative z-10 flex gap-8 mt-8 mb-10">
        {[
          { icon: ShieldCheck, label: "Privacy First", val: "100%" },
          { icon: Activity, label: "Accuracy", val: "94.2%" },
          { icon: GraduationCap, label: "Students", val: "50K+" },
        ].map(({ icon: Icon, label, val }) => (
          <div key={label} className="text-center">
            <p className="text-2xl font-bold text-white">{val}</p>
            <p className="text-xs text-white/50 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Portal cards */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-2xl">
        <Link href="/auth/institute/login" className="portal-card group">
          <div className="portal-icon-wrap institute-icon">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white mt-4 mb-1">Institute Portal</h2>
          <p className="text-sm text-white/60 mb-5">Manage students, run AI analysis, view risk alerts.</p>
          <span className="portal-cta institute-cta">
            Institute Login <span className="ml-1">→</span>
          </span>
        </Link>

        <Link href="/auth/student/login" className="portal-card group">
          <div className="portal-icon-wrap student-icon">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white mt-4 mb-1">Student Portal</h2>
          <p className="text-sm text-white/60 mb-5">Track wellness, focus scores, sleep, and productivity.</p>
          <span className="portal-cta student-cta">
            Student Login <span className="ml-1">→</span>
          </span>
        </Link>
      </div>

      <p className="relative z-10 text-white/30 text-xs mt-10">
        © 2025 Synapse AI · Privacy-compliant · FERPA Ready
      </p>
    </div>
  );
}
