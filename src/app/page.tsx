import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Brain,
  FileText,
  Zap,
  BarChart3,
  MessageSquare,
  Calendar,
  HelpCircle,
  ArrowRight,
  Upload,
  CheckCircle,
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Smart Upload Hub",
    desc: "Upload PDFs, PPTs, images of notes, syllabi, and question banks. We parse everything.",
  },
  {
    icon: MessageSquare,
    title: "Ask From Your Material",
    desc: "Ask questions and get answers grounded in YOUR documents — not generic internet content.",
  },
  {
    icon: Calendar,
    title: "Syllabus to Study Plan",
    desc: "Upload your syllabus and get a 7-day or 30-day exam prep roadmap instantly.",
  },
  {
    icon: FileText,
    title: "Exam Notes Generator",
    desc: "Unit-wise notes, 5-mark answers, cheat sheets — formatted for how exams actually work.",
  },
  {
    icon: Brain,
    title: "Quiz & Flashcards",
    desc: "Auto-generated MCQs, descriptive tests, and flashcards from your own material.",
  },
  {
    icon: HelpCircle,
    title: "Viva Mode",
    desc: "Likely viva questions with model answers. Practice oral exams with confidence.",
  },
];

const steps = [
  { num: "01", title: "Upload your material", desc: "PDF, PPT, images — anything you study from" },
  { num: "02", title: "Pick your goal", desc: "Pass fast, deep understanding, or improve GPA" },
  { num: "03", title: "Get your dashboard", desc: "Notes, plans, quizzes — built from your docs" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans">
      {/* Nav */}
      <nav className="border-b border-zinc-800/60 backdrop-blur-sm sticky top-0 z-50 bg-zinc-950/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">ScholarForge</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-zinc-50">
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-indigo-500 hover:bg-indigo-600 text-white">
                Start Free
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <Badge
          variant="secondary"
          className="mb-6 bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-4 py-1"
        >
          <Zap className="w-3 h-3 mr-1" />
          AI Academic OS for College Students
        </Badge>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-none">
          Upload syllabus.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400">
            Ace exams.
          </span>
        </h1>

        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          AI notes, quizzes, study plans, viva prep, and summaries — all built from{" "}
          <span className="text-zinc-200 font-medium">your actual course material</span>.
          Not generic internet answers.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-8 py-6 text-base font-semibold rounded-xl"
            >
              Start Free — No credit card
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button
              size="lg"
              variant="outline"
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 px-8 py-6 text-base rounded-xl"
            >
              Sign in
            </Button>
          </Link>
        </div>

        {/* Social proof hints */}
        <div className="mt-12 flex items-center justify-center gap-6 text-sm text-zinc-500">
          {["Notes from your docs", "Viva prep in minutes", "Exam-ready quizzes"].map((item) => (
            <span key={item} className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-zinc-800/50">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold mb-3">From chaos to confidence in 3 steps</h2>
          <p className="text-zinc-400">No setup. Just upload and go.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.num} className="relative">
              <div className="text-5xl font-black text-indigo-500/20 mb-4">{step.num}</div>
              <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-zinc-800/50">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold mb-3">Everything you need to pass</h2>
          <p className="text-zinc-400">Built specifically for how college students actually study.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/40 transition-colors group"
            >
              <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-500/20 transition-colors">
                <f.icon className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Advantage */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-zinc-800/50">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">
              Most tools give answers.
              <br />
              <span className="text-indigo-400">ScholarForge gives outcomes.</span>
            </h2>
            <ul className="space-y-3">
              {[
                "Answers from YOUR docs — not random internet content",
                "Study plans tailored to your syllabus and deadlines",
                "Exam strategy built around your actual material",
                "Viva prep that mirrors what your professors actually ask",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-zinc-300">
                  <CheckCircle className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs text-zinc-500 ml-2">ScholarForge AI Chat</span>
            </div>
            <div className="space-y-3">
              <div className="bg-zinc-800 rounded-xl rounded-tl-sm p-3 text-sm text-zinc-300 max-w-xs">
                Explain Unit 3 of Data Structures — the balancing algorithms
              </div>
              <div className="bg-indigo-500/20 border border-indigo-500/30 rounded-xl rounded-tr-sm p-3 text-sm text-zinc-200 ml-auto max-w-xs">
                Based on your uploaded notes, Unit 3 covers AVL trees and Red-Black trees.
                AVL trees maintain balance using rotation factors...
                <span className="block mt-1 text-xs text-indigo-400">[Source: Unit3_DSA.pdf, pg 4]</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <span className="text-xs text-zinc-500">Grounded in your material — always cited</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/20 border border-indigo-500/20 rounded-3xl p-12 text-center">
          <h2 className="text-4xl font-black mb-4">
            Start scoring higher today.
          </h2>
          <p className="text-zinc-400 mb-8 text-lg">
            Upload your syllabus and get your personalized study dashboard in seconds.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-10 py-6 text-base font-semibold rounded-xl"
            >
              Get started free
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-sm text-zinc-600">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-indigo-500 rounded flex items-center justify-center">
              <BookOpen className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium text-zinc-400">ScholarForge</span>
          </div>
          <span>Built for students who want to win.</span>
        </div>
      </footer>
    </div>
  );
}
