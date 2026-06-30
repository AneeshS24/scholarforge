"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  Upload,
  MessageSquare,
  Calendar,
  GraduationCap,
  Flame,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/chat", label: "AI Chat", icon: MessageSquare },
  { href: "/planner", label: "Study Plan", icon: Calendar },
  { href: "/exam", label: "Exam Mode", icon: GraduationCap },
];

interface SidebarProps {
  userEmail?: string;
  userName?: string;
  streak?: number;
}

export function Sidebar({ userEmail, userName, streak = 0 }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 bg-zinc-950 border-r border-zinc-800/50 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-4 border-b border-zinc-800/50">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-zinc-50 tracking-tight">ScholarForge</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
                  : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50"
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-zinc-800/50">
        {streak > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 mb-2 bg-orange-500/10 border border-orange-500/20 rounded-lg">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-orange-400 font-medium">{streak} day streak</span>
          </div>
        )}
        <div className="flex items-center gap-2 px-3 py-2 mb-1">
          <div className="w-6 h-6 rounded-full bg-indigo-500/30 flex items-center justify-center text-xs text-indigo-300 font-bold">
            {(userName || userEmail || "?")[0].toUpperCase()}
          </div>
          <span className="text-xs text-zinc-400 truncate flex-1">{userName || userEmail}</span>
        </div>
      </div>
    </aside>
  );
}
