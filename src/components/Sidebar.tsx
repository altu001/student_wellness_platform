"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { logout } from "@/app/actions/auth";
import {
  LayoutDashboard,
  BrainCircuit,
  Activity,
  ShieldAlert,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft
} from "lucide-react";

const studentLinks = [
  { name: "Dashboard", href: "/student", icon: LayoutDashboard },
  { name: "Wellness & AI", href: "/student/wellness", icon: BrainCircuit },
  { name: "Productivity", href: "/student/productivity", icon: Activity },
];

const instituteLinks = [
  { name: "Overview", href: "/institute", icon: LayoutDashboard },
  { name: "Risk Alerts", href: "/institute/alerts", icon: ShieldAlert },
];

export default function Sidebar() {
  const pathname = usePathname();
  const isInstitute = pathname?.startsWith("/institute");
  const links = isInstitute ? instituteLinks : studentLinks;
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      initial={{ width: 260 }}
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="h-screen bg-card border-r border-border flex flex-col relative z-20"
    >
      <div className="p-6 flex items-center justify-between">
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 font-bold text-xl tracking-tight text-foreground"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            Synapse AI
          </motion.div>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
          </div>
        )}
        
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-4 top-8 w-8 h-8 bg-card border border-border rounded-full flex items-center justify-center hover:bg-muted transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <div className="px-3 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {!collapsed ? (isInstitute ? "Institute Admin" : "Student Portal") : "Menu"}
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;

          return (
            <Link key={link.name} href={link.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <Icon size={20} className={isActive ? "text-primary" : ""} />
                {!collapsed && (
                  <span className="whitespace-nowrap">
                    {link.name}
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-2">
        <Link href={isInstitute ? "/student" : "/institute"}>
          <div className="flex items-center gap-4 px-4 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
            <Settings size={20} />
            {!collapsed && <span className="font-medium whitespace-nowrap">Switch Role</span>}
          </div>
        </Link>
        <button onClick={() => logout()} className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-all cursor-pointer">
          <LogOut size={20} />
          {!collapsed && <span className="font-medium whitespace-nowrap">Sign Out</span>}
        </button>
      </div>
    </motion.aside>
  );
}

