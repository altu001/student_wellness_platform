"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, Legend,
} from "recharts";
import {
  Activity, Brain, Clock, Zap, AlertTriangle, TrendingUp, TrendingDown,
  Loader2, ShieldAlert, Moon, BookOpen, Smartphone, Eye, X,
  Sparkles, Calendar, Heart, Flame, Send, Bot, Minimize2,
} from "lucide-react";

// ── Static enrichment data ──────────────────────────────────────────────────
const FOCUS_WEEK = [
  { day: "Mon", focus: 72 }, { day: "Tue", focus: 85 }, { day: "Wed", focus: 61 },
  { day: "Thu", focus: 90 }, { day: "Fri", focus: 78 }, { day: "Sat", focus: 45 }, { day: "Sun", focus: 38 },
];
const SLEEP_CYCLE = [
  { time: "10 PM", depth: 15 }, { time: "11 PM", depth: 50 }, { time: "12 AM", depth: 82 },
  { time: "1 AM", depth: 91 }, { time: "2 AM", depth: 86 }, { time: "3 AM", depth: 68 },
  { time: "4 AM", depth: 55 }, { time: "5 AM", depth: 35 }, { time: "6 AM", depth: 18 },
];
const ATTENDANCE_TREND = [
  { week: "Wk 1", pct: 95 }, { week: "Wk 2", pct: 88 }, { week: "Wk 3", pct: 92 },
  { week: "Wk 4", pct: 76 }, { week: "Wk 5", pct: 80 }, { week: "Wk 6", pct: 72 },
];
const ACADEMIC_TREND = [
  { subject: "Math", score: 78 }, { subject: "Physics", score: 65 },
  { subject: "CS", score: 88 }, { subject: "English", score: 72 }, { subject: "Chem", score: 58 },
];
const APP_CATEGORIES = [
  { name: "Social Media", value: 32, color: "#f43f5e" },
  { name: "Study", value: 25, color: "#3b82f6" },
  { name: "Entertainment", value: 20, color: "#f59e0b" },
  { name: "Gaming", value: 13, color: "#8b5cf6" },
  { name: "Others", value: 10, color: "#10b981" },
];
const AI_INSIGHTS = [
  { icon: Zap, color: "#f59e0b", bg: "#fef3c7", label: "Peak Focus", text: "Best focus window: 10:11 AM – 12:30 PM. Schedule complex tasks here." },
  { icon: Moon, color: "#6366f1", bg: "#eef2ff", label: "Sleep Impact", text: "Late-night phone usage (past 1 AM, 4× this week) is reducing memory recall by ~23%." },
  { icon: Smartphone, color: "#f43f5e", bg: "#fff1f2", label: "Social App Spike", text: "Social media usage spikes +340% on weekends — correlates with Monday productivity dips." },
  { icon: BookOpen, color: "#10b981", bg: "#d1fae5", label: "Study Tip", text: "You retain 23% more with 15-min breaks between sessions. Try the Pomodoro technique." },
  { icon: Eye, color: "#06b6d4", bg: "#cffafe", label: "Screen Time", text: "6.2h avg daily screen time. Reducing by 1h leads to measurable focus gains within a week." },
];

function todayLabel() {
  return new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// ── Alert banner ─────────────────────────────────────────────────────────────
function AlertBanner({ title, message, color, onDismiss }: { title: string; message: string; color: "red" | "orange"; onDismiss: () => void }) {
  const styles = {
    red: { wrap: "bg-red-50 border-red-200", bar: "bg-red-500", icon: "text-red-600", title: "text-red-800", msg: "text-red-700" },
    orange: { wrap: "bg-orange-50 border-orange-200", bar: "bg-orange-500", icon: "text-orange-600", title: "text-orange-800", msg: "text-orange-700" },
  }[color];
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      className={`relative flex items-start gap-4 p-4 rounded-2xl border ${styles.wrap} overflow-hidden`}>
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${styles.bar}`} />
      <ShieldAlert className={`w-5 h-5 mt-0.5 flex-shrink-0 ${styles.icon}`} />
      <div className="flex-1 ml-1">
        <p className={`font-semibold text-sm ${styles.title}`}>{title}</p>
        <p className={`text-sm mt-0.5 ${styles.msg}`}>{message}</p>
      </div>
      <button onClick={onDismiss} className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"><X size={16} /></button>
    </motion.div>
  );
}

// ── Interactive AI Agent ──────────────────────────────────────────────────────
function AIAgent({ metrics }: { metrics: any }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{role: "ai"|"user", text: string}[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (open && messages.length === 0) {
      setIsTyping(true);
      fetch("/api/student/ai-agent")
        .then(res => res.json())
        .then(data => {
          setIsTyping(false);
          if (data.success) {
            setMessages([{ role: "ai", text: data.report }]);
          } else {
            setMessages([{ role: "ai", text: "Hi! I'm Synapse AI. I'm having trouble analyzing your data right now, but I'm here to help!" }]);
          }
        })
        .catch(() => {
          setIsTyping(false);
          setMessages([{ role: "ai", text: "Hi! I'm Synapse AI. I'm here to help." }]);
        });
    }
  }, [open, messages.length]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setIsTyping(true);
    
    try {
      const res = await fetch("/api/student/ai-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await res.json();
      setIsTyping(false);
      if (data.success) {
        setMessages(prev => [...prev, { role: "ai", text: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: "ai", text: "Sorry, I couldn't process that right now." }]);
      }
    } catch {
      setIsTyping(false);
      setMessages(prev => [...prev, { role: "ai", text: "Network error. Please try again." }]);
    }
  };

  return (
    <>
      {!open && (
        <motion.button 
          initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.05 }}
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 p-4 bg-primary text-primary-foreground rounded-full shadow-xl flex items-center justify-center z-50">
          <Sparkles className="w-6 h-6" />
        </motion.button>
      )}
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 w-80 md:w-96 bg-card border border-border shadow-2xl rounded-2xl flex flex-col overflow-hidden z-50"
            style={{ height: "500px", maxHeight: "80vh" }}>
            <div className="bg-primary p-4 text-primary-foreground flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                <span className="font-semibold">Synapse AI Agent</span>
              </div>
              <button onClick={() => setOpen(false)} className="hover:bg-primary-foreground/20 p-1 rounded"><Minimize2 className="w-4 h-4" /></button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto bg-muted/30 flex flex-col gap-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role === "ai" && <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Bot className="w-4 h-4 text-primary" /></div>}
                  <div className={`p-3 rounded-2xl text-sm ${m.role === "user" ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-card border border-border rounded-bl-sm whitespace-pre-wrap"}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-2 justify-start">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Bot className="w-4 h-4 text-primary" /></div>
                  <div className="p-3 rounded-2xl bg-card border border-border text-sm text-muted-foreground flex items-center gap-1">
                    <span className="animate-bounce">●</span><span className="animate-bounce delay-75" style={{animationDelay: "150ms"}}>●</span><span className="animate-bounce delay-150" style={{animationDelay: "300ms"}}>●</span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 bg-card border-t border-border flex items-center gap-2">
              <input 
                value={input} onChange={e => setInput(e.target.value)} 
                onKeyDown={e => e.key === "Enter" && handleSend()}
                placeholder="Ask your AI agent..." 
                className="flex-1 bg-muted px-3 py-2 rounded-xl text-sm outline-none border border-transparent focus:border-primary/30"
              />
              <button onClick={handleSend} disabled={!input.trim()} className="p-2 bg-primary text-primary-foreground rounded-xl disabled:opacity-50">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── Score card ────────────────────────────────────────────────────────────────
function ScoreCard({ title, value, trend, icon: Icon, iconBg, iconColor, type = "default" }: any) {
  const isPos = trend?.startsWith("+");
  return (
    <motion.div whileHover={{ y: -3, boxShadow: "0 8px 30px rgba(0,0,0,0.10)" }} transition={{ type: "spring", stiffness: 400 }}
      className="glass p-5 rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div className={`p-2 rounded-xl ${iconBg}`}><Icon className={`w-5 h-5 ${iconColor}`} /></div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 ${isPos ? "text-green-700 bg-green-100" : "text-red-700 bg-red-100"}`}>
            {isPos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{trend}
          </span>
        )}
      </div>
      <h3 className="text-muted-foreground text-xs font-medium uppercase tracking-wide mb-1">{title}</h3>
      <p className={`text-3xl font-bold ${type === "warning" ? "text-yellow-600" : type === "success" ? "text-green-600" : type === "danger" ? "text-red-600" : "text-foreground"}`}>{value}</p>
    </motion.div>
  );
}

// ── Chart card wrapper ────────────────────────────────────────────────────────
function ChartCard({ title, subtitle, children, className = "" }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-2xl p-6 shadow-sm border border-border bg-card ${className}`}>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </motion.div>
  );
}

const CHART_STYLE = { backgroundColor: "#ffffff", borderColor: "#e4e4e7", borderRadius: "8px" };
const AXIS_STYLE = { stroke: "#71717a", tick: { fill: "#71717a" }, axisLine: false as const, tickLine: false as const };

// ── Main dashboard ────────────────────────────────────────────────────────────
export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [privacySettings, setPrivacySettings] = useState({ shareAttendance: true, shareAppUsage: true, allowAIAnalysis: true });
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: "academic", color: "red" as const, title: "⚠ High Academic Risk Detected", message: "Academic score (62%) combined with attendance (72%) is below safe thresholds. Immediate counselling is recommended." },
    { id: "sleep", color: "orange" as const, title: "🌙 Sleep Deficit Detected", message: "Phone usage detected past 1:00 AM on 4 consecutive nights. Estimated sleep loss: ~6.5 hours this week." },
  ]);

  useEffect(() => {
    Promise.all([
      fetch("/api/student/dashboard").then(r => r.json()),
      fetch("/api/student/privacy").then(r => r.json()),
    ]).then(([dash, priv]) => {
      if (dash.success) setData(dash.data);
      if (priv.success && Object.keys(priv.settings).length > 0) setPrivacySettings(priv.settings);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const savePrivacy = async () => {
    setSavingPrivacy(true);
    await fetch("/api/student/privacy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings: privacySettings }) }).catch(() => {});
    setShowPrivacy(false);
    setSavingPrivacy(false);
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!data) return <div className="p-8 text-muted-foreground">Error loading dashboard data.</div>;

  const { productivityData, sleepData, appUsageData, metrics, user, instituteName } = data;
  const screenTimeTotal = (appUsageData as any[]).reduce((s: number, a: any) => s + a.value, 0);

  return (
    <div className="space-y-6">

      {/* ── Date strip ── */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
        <Calendar className="w-4 h-4" />
        <span>Data as of <strong className="text-foreground">{todayLabel()}</strong></span>
      </div>

      {/* ── Header ── */}
      <header className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome back, {user.name || user.email.split("@")[0]} 👋
          </h1>
          {instituteName && (
            <span className="inline-flex items-center mt-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest">
              {instituteName}
            </span>
          )}
          <p className="text-muted-foreground text-sm mt-1">Your daily wellness &amp; productivity overview.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm font-medium">
            <Zap className="w-4 h-4" /> Peak Focus: 10:11 AM
          </div>
          <button onClick={() => setShowPrivacy(true)} className="px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 border border-border transition-colors">
            Privacy Settings
          </button>
        </div>
      </header>

      {/* ── Smart Alerts ── */}
      <AnimatePresence>
        {alerts.map(a => (
          <AlertBanner key={a.id} title={a.title} message={a.message} color={a.color}
            onDismiss={() => setAlerts(prev => prev.filter(x => x.id !== a.id))} />
        ))}
      </AnimatePresence>

      {/* ── Score Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScoreCard title="Focus Score" value={`${metrics.avgFocus}%`} trend="+5%" icon={Activity} iconBg="bg-blue-100" iconColor="text-blue-600" />
        <ScoreCard title="Wellness Score" value="74%" trend="+3%" icon={Heart} iconBg="bg-pink-100" iconColor="text-pink-600" />
        <ScoreCard title="Burnout Risk" value="Medium" icon={Flame} iconBg="bg-orange-100" iconColor="text-orange-600" type="warning" />
        <ScoreCard title="Avg Sleep" value={`${metrics.avgSleep}h`} trend="-0.5h" icon={Moon} iconBg="bg-indigo-100" iconColor="text-indigo-600" type="warning" />
      </div>

      {/* ── AI Insights ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-6 border border-primary/20 bg-primary/[0.03] shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-primary/10 rounded-lg"><Sparkles className="w-5 h-5 text-primary" /></div>
          <div>
            <h2 className="text-base font-semibold text-foreground">Synapse AI Insights</h2>
            <p className="text-xs text-muted-foreground">Personalized analysis of your digital patterns</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {AI_INSIGHTS.map((ins, i) => (
            <motion.div key={ins.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="flex gap-3 p-3 rounded-xl border border-border bg-card hover:shadow-md transition-shadow">
              <div className="p-2 rounded-lg flex-shrink-0" style={{ backgroundColor: ins.bg }}>
                <ins.icon className="w-4 h-4" style={{ color: ins.color }} />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground mb-0.5">{ins.label}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{ins.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Charts Row 1: Productivity + App Pie ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard title="Weekly Productivity" subtitle="Focus & energy levels across the week" className="lg:col-span-2">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="day" {...AXIS_STYLE} />
                <YAxis {...AXIS_STYLE} />
                <Tooltip contentStyle={CHART_STYLE} />
                <Legend />
                <Line type="monotone" dataKey="focus" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 7 }} name="Focus" />
                <Line type="monotone" dataKey="energy" stroke="#93c5fd" strokeWidth={2.5} dot={{ r: 4 }} name="Energy" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="App Category Usage" subtitle={`${(screenTimeTotal / 100 * 6.2).toFixed(1)}h avg screen time`}>
          <div className="h-44 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={APP_CATEGORIES} cx="50%" cy="50%" innerRadius={52} outerRadius={72} paddingAngle={4} dataKey="value" stroke="none">
                  {APP_CATEGORIES.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={CHART_STYLE} formatter={(v: any) => [`${v}%`, ""]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-bold text-foreground">6.2h</span>
              <span className="text-xs text-muted-foreground">Screen Time</span>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {APP_CATEGORIES.map(a => (
              <div key={a.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: a.color }} />
                <span className="text-xs text-muted-foreground truncate">{a.name} ({a.value}%)</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* ── Charts Row 2: Focus Analysis + Sleep Cycle ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Focus Analysis — This Week" subtitle="Which day had the highest focus?">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FOCUS_WEEK}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="day" {...AXIS_STYLE} />
                <YAxis {...AXIS_STYLE} domain={[0, 100]} />
                <Tooltip contentStyle={CHART_STYLE} cursor={{ fill: "#f4f4f5" }} />
                <Bar dataKey="focus" radius={[6, 6, 0, 0]} name="Focus %">
                  {FOCUS_WEEK.map((e, i) => (
                    <Cell key={i} fill={e.focus === Math.max(...FOCUS_WEEK.map(d => d.focus)) ? "#2563eb" : "#bfdbfe"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Sleep Cycle" subtitle="Estimated sleep depth pattern last night">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SLEEP_CYCLE}>
                <defs>
                  <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="time" {...AXIS_STYLE} />
                <YAxis {...AXIS_STYLE} domain={[0, 100]} />
                <Tooltip contentStyle={CHART_STYLE} />
                <Area type="monotone" dataKey="depth" stroke="#6366f1" strokeWidth={2.5} fill="url(#sleepGrad)" name="Sleep Depth" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* ── Charts Row 3: Attendance + Academic ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Attendance Trend" subtitle="Weekly attendance percentage (last 6 weeks)">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ATTENDANCE_TREND}>
                <defs>
                  <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="week" {...AXIS_STYLE} />
                <YAxis {...AXIS_STYLE} domain={[60, 100]} />
                <Tooltip contentStyle={CHART_STYLE} formatter={(v: any) => [`${v}%`, "Attendance"]} />
                <Area type="monotone" dataKey="pct" stroke="#10b981" strokeWidth={2.5} fill="url(#attGrad)" name="Attendance %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Academic Score by Subject" subtitle="Current scores across subjects">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ACADEMIC_TREND} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e4e4e7" />
                <XAxis type="number" {...AXIS_STYLE} domain={[0, 100]} />
                <YAxis type="category" dataKey="subject" {...AXIS_STYLE} width={55} />
                <Tooltip contentStyle={CHART_STYLE} cursor={{ fill: "#f4f4f5" }} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} name="Score">
                  {ACADEMIC_TREND.map((e, i) => (
                    <Cell key={i} fill={e.score < 65 ? "#ef4444" : e.score < 75 ? "#f59e0b" : "#2563eb"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-foreground mt-2">🔴 &lt;65 at risk &nbsp;🟡 65–75 needs improvement &nbsp;🔵 &gt;75 good</p>
        </ChartCard>
      </div>

      {/* ── Privacy Modal ── */}
      <AnimatePresence>
        {showPrivacy && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card w-full max-w-md p-6 rounded-2xl shadow-xl border border-border">
              <h2 className="text-xl font-bold text-foreground mb-1">Privacy &amp; Data Control</h2>
              <p className="text-sm text-muted-foreground mb-5">Manage how your data is shared with the institute.</p>
              <div className="space-y-4 mb-6">
                {[
                  { key: "shareAttendance", label: "Share Attendance Data" },
                  { key: "shareAppUsage", label: "Share App Usage Data" },
                  { key: "allowAIAnalysis", label: "Allow AI Analysis for Wellness Alerts" },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-medium text-foreground">{label}</span>
                    <input type="checkbox" checked={(privacySettings as any)[key]}
                      onChange={e => setPrivacySettings(p => ({ ...p, [key]: e.target.checked }))}
                      className="w-4 h-4 accent-primary" />
                  </label>
                ))}
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowPrivacy(false)} className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-lg">Cancel</button>
                <button onClick={savePrivacy} disabled={savingPrivacy} className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 flex items-center gap-2">
                  {savingPrivacy && <Loader2 className="w-4 h-4 animate-spin" />} Save Settings
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating AI Agent */}
      <AIAgent metrics={metrics} />
    </div>
  );
}
