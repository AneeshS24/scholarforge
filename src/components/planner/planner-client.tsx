"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Loader2,
  CheckCircle,
  Clock,
  Zap,
  BookOpen,
  ChevronRight,
  RotateCcw,
  Lightbulb,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface Subject {
  id: string;
  name: string;
  color: string;
  exam_date: string | null;
}

interface PlanDay {
  day: number;
  date_label: string;
  title: string;
  tasks: string[];
  estimated_hours: number;
  priority: "high" | "medium" | "low";
}

interface StudyPlan {
  title: string;
  duration: string;
  overview: string;
  days: PlanDay[];
  tips: string[];
}

const priorityConfig = {
  high: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: "High Priority" },
  medium: { color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20", label: "Medium" },
  low: { color: "text-green-400", bg: "bg-green-500/10 border-green-500/20", label: "Light" },
};

export function PlannerClient({ subjects }: { subjects: Subject[] }) {
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.id || "");
  const [planType, setPlanType] = useState<"7-day" | "30-day">("7-day");
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState<Set<string>>(new Set());

  const currentSubject = subjects.find((s) => s.id === selectedSubject);

  async function generatePlan() {
    if (!selectedSubject) {
      toast.error("Select a subject first");
      return;
    }
    setLoading(true);
    setPlan(null);
    setCheckedTasks(new Set());
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: "plan",
          subjectId: selectedSubject,
          subjectName: currentSubject?.name,
          planType,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const planContent = data.content as StudyPlan;
        setPlan(planContent);
        toast.success("Study plan generated!");
      } else {
        toast.error(data.error || "Failed to generate plan");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function toggleTask(dayIndex: number, taskIndex: number) {
    const key = `${dayIndex}-${taskIndex}`;
    setCheckedTasks((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  const totalTasks = plan?.days?.flatMap((d) => d.tasks).length || 0;
  const completedTasks = checkedTasks.size;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-50 mb-1">Study Planner</h1>
        <p className="text-zinc-500 text-sm">
          Upload your syllabus, then generate a personalized day-by-day study roadmap.
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-8 flex-wrap">
        {subjects.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <Link href="/dashboard" className="text-indigo-400 hover:underline">
              Create a subject first
            </Link>
          </div>
        ) : (
          <>
            <Select value={selectedSubject} onValueChange={(v) => { setSelectedSubject(v ?? ''); setPlan(null); }}>
              <SelectTrigger className="bg-zinc-900 border-zinc-700 text-zinc-200 w-56">
                <SelectValue placeholder="Select subject..." />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-700">
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-zinc-200 focus:bg-zinc-800">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={planType} onValueChange={(v) => setPlanType((v ?? '7-day') as "7-day" | "30-day")}>
              <SelectTrigger className="bg-zinc-900 border-zinc-700 text-zinc-200 w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-700">
                <SelectItem value="7-day" className="text-zinc-200 focus:bg-zinc-800">7-Day Plan</SelectItem>
                <SelectItem value="30-day" className="text-zinc-200 focus:bg-zinc-800">30-Day Plan</SelectItem>
              </SelectContent>
            </Select>

            <Button
              onClick={generatePlan}
              disabled={loading || !selectedSubject}
              className="bg-indigo-500 hover:bg-indigo-600 text-white gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              {loading ? "Generating..." : "Generate Plan"}
            </Button>

            {plan && (
              <Button
                onClick={() => { setPlan(null); setCheckedTasks(new Set()); }}
                variant="outline"
                size="sm"
                className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Regenerate
              </Button>
            )}
          </>
        )}
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-zinc-500 text-sm">Analyzing your syllabus and building your plan...</p>
        </div>
      )}

      {!plan && !loading && subjects.length > 0 && (
        <div className="text-center py-16">
          <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-7 h-7 text-indigo-400" />
          </div>
          <h3 className="text-zinc-300 font-semibold mb-2">No plan generated yet</h3>
          <p className="text-zinc-600 text-sm max-w-sm mx-auto">
            Upload your syllabus documents, select a subject, and generate a personalized study roadmap.
          </p>
        </div>
      )}

      {plan && !loading && (
        <div className="space-y-6">
          {/* Plan header */}
          <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h2 className="text-lg font-bold text-zinc-100">{plan.title}</h2>
                <p className="text-sm text-zinc-500 mt-1">{plan.overview}</p>
              </div>
              <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shrink-0 ml-3">
                {plan.duration}
              </Badge>
            </div>
            {totalTasks > 0 && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                  <span>Overall progress</span>
                  <span>{completedTasks}/{totalTasks} tasks</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Days */}
          <div className="space-y-4">
            {(plan.days || []).map((day, dayIndex) => {
              const config = priorityConfig[day.priority] || priorityConfig.medium;
              const dayCompleted = day.tasks.every((_, ti) => checkedTasks.has(`${dayIndex}-${ti}`));
              return (
                <div
                  key={dayIndex}
                  className={`border rounded-xl overflow-hidden ${
                    dayCompleted ? "border-green-500/20 bg-green-500/5" : "border-zinc-800 bg-zinc-900"
                  }`}
                >
                  <div className="flex items-center justify-between p-4 pb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                          dayCompleted ? "bg-green-500/20 text-green-400" : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {dayCompleted ? <CheckCircle className="w-4 h-4" /> : day.day}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-zinc-600">{day.date_label}</span>
                          <ChevronRight className="w-3 h-3 text-zinc-700" />
                          <span className="font-medium text-zinc-200 text-sm">{day.title}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-600 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {day.estimated_hours}h
                      </span>
                      <Badge className={`text-xs ${config.bg} ${config.color} border`}>
                        {config.label}
                      </Badge>
                    </div>
                  </div>
                  <div className="px-4 pb-4 space-y-2">
                    {day.tasks.map((task, taskIndex) => {
                      const key = `${dayIndex}-${taskIndex}`;
                      const done = checkedTasks.has(key);
                      return (
                        <button
                          key={taskIndex}
                          onClick={() => toggleTask(dayIndex, taskIndex)}
                          className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg transition-colors text-sm ${
                            done
                              ? "text-zinc-600 line-through bg-zinc-800/30"
                              : "text-zinc-300 hover:bg-zinc-800/50"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded border shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                              done
                                ? "bg-indigo-500 border-indigo-500"
                                : "border-zinc-600 hover:border-indigo-500"
                            }`}
                          >
                            {done && <CheckCircle className="w-3 h-3 text-white" />}
                          </div>
                          {task}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tips */}
          {plan.tips && plan.tips.length > 0 && (
            <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-semibold text-amber-400">Study tips</h4>
              </div>
              <ul className="space-y-1.5">
                {plan.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-zinc-400 flex items-start gap-2">
                    <span className="text-amber-500/50 mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
