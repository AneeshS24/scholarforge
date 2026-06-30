"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  BookOpen,
  MessageSquare,
  FileText,
  Upload,
  Calendar,
  Trash2,
  GraduationCap,
  Flame,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface Subject {
  id: string;
  name: string;
  description: string | null;
  color: string;
  exam_date: string | null;
  progress: number;
  created_at: string;
}

interface Profile {
  full_name: string | null;
  study_streak: number;
  email: string;
}

const COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b",
  "#10b981", "#3b82f6", "#ef4444", "#14b8a6",
];

interface DashboardClientProps {
  profile: Profile | null;
  initialSubjects: Subject[];
  userId: string;
}

export function DashboardClient({ profile, initialSubjects, userId }: DashboardClientProps) {
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newColor, setNewColor] = useState(COLORS[0]);
  const [newExamDate, setNewExamDate] = useState("");
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  const firstName = profile?.full_name?.split(" ")[0] || "Scholar";

  async function createSubject() {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          description: newDesc,
          color: newColor,
          examDate: newExamDate || null,
        }),
      });
      const data = await res.json();
      if (data.subject) {
        setSubjects((prev) => [data.subject, ...prev]);
        setDialogOpen(false);
        setNewName("");
        setNewDesc("");
        setNewColor(COLORS[0]);
        setNewExamDate("");
        toast.success(`${newName} added to your subjects`);
      }
    } finally {
      setCreating(false);
    }
  }

  async function deleteSubject(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This will remove all notes and chats.`)) return;
    const res = await fetch(`/api/subjects?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      toast.success("Subject deleted");
    }
  }

  const daysUntilExam = (examDate: string) => {
    const diff = Math.ceil(
      (new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return diff;
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-50">
            Hey {firstName}
          </h1>
          <p className="text-zinc-500 mt-0.5">
            {subjects.length === 0
              ? "Add your first subject to get started"
              : `${subjects.length} subject${subjects.length !== 1 ? "s" : ""} — let's get studying`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(profile?.study_streak || 0) > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-2 bg-orange-500/10 border border-orange-500/20 rounded-xl text-sm text-orange-400">
              <Flame className="w-4 h-4" />
              <span className="font-semibold">{profile?.study_streak}</span>
              <span className="text-orange-400/70">day streak</span>
            </div>
          )}
          <Button
            onClick={() => setDialogOpen(true)}
            className="bg-indigo-500 hover:bg-indigo-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Subject
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger className="hidden" />
            <DialogContent className="bg-zinc-900 border-zinc-800 text-zinc-50">
              <DialogHeader>
                <DialogTitle>Add a subject</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="space-y-1.5">
                  <Label className="text-zinc-300">Subject name</Label>
                  <Input
                    placeholder="e.g. Data Structures, Engineering Maths"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="bg-zinc-800 border-zinc-700 text-zinc-100 focus:border-indigo-500"
                    onKeyDown={(e) => e.key === "Enter" && createSubject()}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-300">Description (optional)</Label>
                  <Input
                    placeholder="e.g. Semester 4, Prof. Mehta"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="bg-zinc-800 border-zinc-700 text-zinc-100 focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-300">Exam date (optional)</Label>
                  <Input
                    type="date"
                    value={newExamDate}
                    onChange={(e) => setNewExamDate(e.target.value)}
                    className="bg-zinc-800 border-zinc-700 text-zinc-100 focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-300">Color</Label>
                  <div className="flex gap-2 flex-wrap">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setNewColor(c)}
                        className={`w-7 h-7 rounded-full border-2 transition-all ${
                          newColor === c ? "border-white scale-110" : "border-transparent"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <Button
                  onClick={createSubject}
                  disabled={creating || !newName.trim()}
                  className="w-full bg-indigo-500 hover:bg-indigo-600 text-white"
                >
                  {creating ? "Creating..." : "Add subject"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick actions */}
      {subjects.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { icon: MessageSquare, label: "Chat with AI", href: "/chat", color: "indigo" },
            { icon: Upload, label: "Upload docs", href: "/upload", color: "violet" },
            { icon: GraduationCap, label: "Exam mode", href: "/exam", color: "purple" },
            { icon: Calendar, label: "Study plan", href: "/planner", color: "pink" },
          ].map((action) => (
            <Link key={action.label} href={action.href}>
              <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors cursor-pointer group">
                <action.icon className="w-5 h-5 text-zinc-400 group-hover:text-indigo-400 mb-2 transition-colors" />
                <span className="text-sm text-zinc-400 group-hover:text-zinc-200 transition-colors">{action.label}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Subjects grid */}
      {subjects.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-zinc-200 mb-2">No subjects yet</h3>
          <p className="text-zinc-500 mb-6 text-sm max-w-sm mx-auto">
            Add your first subject, upload your syllabus or notes, and let AI build your study plan.
          </p>
          <Button
            onClick={() => setDialogOpen(true)}
            className="bg-indigo-500 hover:bg-indigo-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add your first subject
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => {
            const days = subject.exam_date ? daysUntilExam(subject.exam_date) : null;
            return (
              <div
                key={subject.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all group relative"
              >
                {/* Color bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{ backgroundColor: subject.color }}
                />

                <div className="flex items-start justify-between mt-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-zinc-100 truncate">{subject.name}</h3>
                    {subject.description && (
                      <p className="text-xs text-zinc-500 mt-0.5 truncate">{subject.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteSubject(subject.id, subject.name)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-400 text-zinc-600 ml-2 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Exam countdown */}
                {days !== null && (
                  <div className={`mt-3 flex items-center gap-1.5 text-xs ${
                    days <= 3 ? "text-red-400" : days <= 7 ? "text-yellow-400" : "text-zinc-500"
                  }`}>
                    <Calendar className="w-3.5 h-3.5" />
                    {days > 0 ? `Exam in ${days} day${days !== 1 ? "s" : ""}` : days === 0 ? "Exam today!" : "Exam passed"}
                  </div>
                )}

                {/* Progress */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                    <span>Progress</span>
                    <span>{subject.progress}%</span>
                  </div>
                  <Progress value={subject.progress} className="h-1.5 bg-zinc-800" />
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <Link href={`/chat?subject=${subject.id}`} className="flex-1">
                    <Button size="sm" variant="outline" className="w-full border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 text-xs gap-1.5">
                      <MessageSquare className="w-3 h-3" />
                      Chat
                    </Button>
                  </Link>
                  <Link href={`/exam?subject=${subject.id}`} className="flex-1">
                    <Button size="sm" variant="outline" className="w-full border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 text-xs gap-1.5">
                      <Zap className="w-3 h-3" />
                      Study
                    </Button>
                  </Link>
                  <Link href={`/upload?subject=${subject.id}`}>
                    <Button size="sm" variant="outline" className="border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800">
                      <Upload className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>

                <p className="text-xs text-zinc-600 mt-3">
                  Added {formatDistanceToNow(new Date(subject.created_at), { addSuffix: true })}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
