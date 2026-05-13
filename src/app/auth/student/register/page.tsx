"use client";

import { registerStudent } from "@/app/actions/auth";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function StudentRegister() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [institutes, setInstitutes] = useState<{id: string, name: string}[]>([]);

  useEffect(() => {
    fetch("/api/institutes")
      .then(res => res.json())
      .then(data => {
        if (data.success) setInstitutes(data.institutes);
      });
  }, []);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const password = formData.get("password") as string;
    const confirm = formData.get("confirmPassword") as string;

    if (password !== confirm) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    const res = await registerStudent(formData);
    if (res?.error) {
      setError(res.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md glass p-8 rounded-3xl border border-border shadow-lg">
        <h1 className="text-2xl font-bold text-foreground mb-6 text-center">Register Student</h1>
        
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-xl text-sm">{error}</div>}

        <form action={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Select College/Institute</label>
            <select name="instituteId" required className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">-- Choose your Institute --</option>
              {institutes.map(inst => (
                <option key={inst.id} value={inst.id}>{inst.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">College Email ID</label>
            <input type="email" name="email" required className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="student@university.edu" />
            <p className="text-xs text-muted-foreground mt-1">Must match the email registered by your institute.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Password</label>
            <input type="password" name="password" required className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Confirm Password</label>
            <input type="password" name="confirmPassword" required className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition flex justify-center">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/auth/student/login" className="text-primary font-medium hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
