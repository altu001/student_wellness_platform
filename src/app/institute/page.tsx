"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, Users, TrendingDown, ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";

export default function InstituteAdminPortal() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Pre-registration state
  const [preRegEmail, setPreRegEmail] = useState("");
  const [preRegName, setPreRegName] = useState("");
  const [preRegRoll, setPreRegRoll] = useState("");
  const [isPreRegistering, setIsPreRegistering] = useState(false);

  const fetchData = () => {
    fetch("/api/institute/alerts")
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/institute/trigger-analysis", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        alert(`Analysis complete! Generated ${json.newAlertsGenerated} new alerts.`);
        fetchData(); // Refresh alerts
      }
    } catch (e) {
      console.error(e);
      alert("Analysis failed.");
    }
    setIsAnalyzing(false);
  };

  const handlePreRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPreRegistering(true);
    try {
      const res = await fetch("/api/institute/pre-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: preRegEmail, name: preRegName, rollNumber: preRegRoll })
      });
      const json = await res.json();
      if (json.success) {
        alert("Student pre-registered successfully.");
        setPreRegEmail("");
        setPreRegName("");
        setPreRegRoll("");
      } else {
        alert(json.error || "Failed to pre-register");
      }
    } catch (e) {
      alert("Error during pre-registration");
    }
    setIsPreRegistering(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    try {
      const res = await fetch("/api/institute/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (json.success) {
        alert(`Successfully uploaded ${type} data. Processed ${json.processedRows} rows.`);
      } else {
        alert("Upload failed.");
      }
    } catch (err) {
      console.error(err);
      alert("Upload error.");
    }
    setUploading(false);
    // reset input
    e.target.value = '';
  };

  if (loading) {
    return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!data) return <div>Error loading institute data.</div>;

  const { alerts, stats } = data;

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">{data.instituteName} Dashboard</h1>
          <p className="text-muted-foreground">Privacy-first AI alerts and high-risk student monitoring.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <label className="cursor-pointer px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 border border-border transition-colors">
            {uploading ? "Uploading..." : "Upload Attendance (CSV)"}
            <input type="file" accept=".csv" className="hidden" onChange={(e) => handleFileUpload(e, "attendance")} disabled={uploading} />
          </label>
          <label className="cursor-pointer px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 border border-border transition-colors">
            {uploading ? "Uploading..." : "Upload Marksheets"}
            <input type="file" accept=".csv" className="hidden" onChange={(e) => handleFileUpload(e, "marksheets")} disabled={uploading} />
          </label>
          <button 
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin" />}
            {isAnalyzing ? "Analyzing..." : "Run AI Analysis"}
          </button>
        </div>
      </header>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard title="Monitored Students" value={stats.totalMonitored.toLocaleString()} icon={Users} />
        <MetricCard title="Active High-Risk Alerts" value={stats.activeAlerts} icon={ShieldAlert} type="danger" trend="+2" />
        <MetricCard title="Overall Wellness Trend" value="Stable" icon={CheckCircle2} type="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Alerts List */}
        <div className="col-span-1 lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-foreground mb-4">AI Risk Alerts</h2>
          
          {alerts.length === 0 ? (
            <div className="p-8 text-center glass rounded-2xl">
              <p className="text-muted-foreground">No active alerts. All systems nominal.</p>
            </div>
          ) : alerts.map((alert: any, index: number) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              key={alert.id}
              className="glass p-6 rounded-2xl relative overflow-hidden group shadow-sm"
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                alert.riskLevel === 'CRITICAL' ? 'bg-red-500' :
                alert.riskLevel === 'HIGH' ? 'bg-orange-500' : 'bg-yellow-500'
              }`} />
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    alert.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-600' :
                    alert.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-600' : 'bg-yellow-100 text-yellow-600'
                  }`}>
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-foreground font-semibold flex items-center gap-2">
                      {alert.studentId}
                      <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border">
                        {alert.department} • {alert.year}
                      </span>
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.timestamp}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  alert.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-700 border border-red-200' :
                  alert.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-700 border border-orange-200' : 
                  'bg-yellow-100 text-yellow-700 border border-yellow-200'
                }`}>
                  {alert.riskLevel}
                </span>
              </div>
              
              <div className="bg-secondary/50 rounded-xl p-4 border border-border relative">
                <p className="text-sm text-foreground/80 leading-relaxed">
                  <span className="font-semibold text-foreground">AI Analysis: </span>
                  {alert.aiSummary}
                </p>
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="text-primary hover:text-primary/80 flex items-center gap-1 text-xs font-semibold">
                    View Details <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Privacy Note & Department Stats */}
        <div className="col-span-1 space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6 rounded-2xl bg-blue-50 border border-blue-200 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <ShieldAlert className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Privacy Boundary Active</h3>
            </div>
            <p className="text-sm text-blue-800/80 leading-relaxed">
              Raw student data (sleep logs, app usage, emotional states) is fully encrypted. You are viewing computed AI alerts only, maintaining compliance with the institution's privacy consent framework.
            </p>
          </motion.div>

          {/* Pre-Register Students Section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass p-6 rounded-2xl shadow-sm border border-border">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Pre-Register Students
            </h3>
            <p className="text-sm text-muted-foreground mb-4">Authorize student emails to join your institute.</p>
            
            <form onSubmit={handlePreRegister} className="space-y-3">
              <input type="text" placeholder="Full Name" value={preRegName} onChange={e => setPreRegName(e.target.value)} required className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-card" />
              <input type="text" placeholder="Roll Number" value={preRegRoll} onChange={e => setPreRegRoll(e.target.value)} required className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-card" />
              <input type="email" placeholder="Student Email" value={preRegEmail} onChange={e => setPreRegEmail(e.target.value)} required className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-card" />
              <button type="submit" disabled={isPreRegistering} className="w-full py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 flex justify-center items-center">
                {isPreRegistering ? <Loader2 className="w-4 h-4 animate-spin" /> : "Authorize Student"}
              </button>
            </form>
            
            <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2">
              <span className="text-xs text-muted-foreground text-center">Or Bulk Upload (CSV)</span>
              <label className="cursor-pointer text-center py-2 bg-secondary text-secondary-foreground text-sm font-medium rounded-lg hover:bg-secondary/80 transition-colors">
                {uploading ? "Uploading..." : "Upload CSV"}
                <input type="file" accept=".csv" className="hidden" onChange={(e) => handleFileUpload(e, "preregister")} disabled={uploading} />
              </label>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass p-6 rounded-2xl shadow-sm">
            <h3 className="font-semibold text-foreground mb-4">Risk by Department</h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Computer Science</span>
                  <span className="text-red-600 font-semibold">{alerts.filter((a: any) => a.department === "Computer Science").length} Alerts</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 w-[40%]" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Mechanical Eng.</span>
                  <span className="text-orange-500 font-semibold">{alerts.filter((a: any) => a.department === "Mechanical Engineering").length} Alerts</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-orange-400 w-[25%]" />
                </div>
              </div>
            </div>
          </motion.div>
          
          {/* Registered Students List */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass p-6 rounded-2xl shadow-sm border border-border">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Registered Students
            </h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {data.registeredStudents?.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No students registered yet.</p>
              ) : data.registeredStudents?.map((student: any) => (
                <div key={student.id} className="p-3 bg-card border border-border rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{student.name || "Unknown Name"}</p>
                    <p className="text-xs text-muted-foreground">{student.user.email} • {student.rollNumber || "N/A"}</p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded-full border border-border whitespace-nowrap">
                    {student.department || "No Dept"}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, type = "default", trend }: any) {
  const isDanger = type === "danger";
  const isSuccess = type === "success";

  return (
    <div className="glass p-6 rounded-2xl border border-border relative overflow-hidden group shadow-sm bg-card">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2 rounded-xl ${isDanger ? 'bg-red-100 text-red-600' : isSuccess ? 'bg-green-100 text-green-600' : 'bg-secondary text-muted-foreground'}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${isDanger ? 'text-red-700 bg-red-100' : 'text-green-700 bg-green-100'}`}>
            {isDanger ? <TrendingDown className="w-3 h-3 inline mr-1" /> : null}{trend}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-muted-foreground text-sm font-medium mb-1">{title}</h3>
        <p className={`text-3xl font-bold ${isDanger ? 'text-red-600' : isSuccess ? 'text-green-600' : 'text-foreground'}`}>{value}</p>
      </div>
    </div>
  );
}
