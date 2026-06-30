"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText,
  Brain,
  HelpCircle,
  Layers,
  Loader2,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  XCircle,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

interface Subject {
  id: string;
  name: string;
  color: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GeneratedContent = any;

function NotesView({ content }: { content: GeneratedContent }) {
  const text = content?.text || "";
  return (
    <div className="prose prose-invert prose-sm max-w-none">
      <ReactMarkdown>{text}</ReactMarkdown>
    </div>
  );
}

function QuizView({ content }: { content: GeneratedContent }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const questions = content?.questions || [];

  const score = submitted
    ? questions.filter((q: { id: number; answer: string }) => answers[q.id] === q.answer).length
    : 0;

  function reset() {
    setAnswers({});
    setSubmitted(false);
  }

  if (questions.length === 0) {
    return <p className="text-zinc-500">No questions generated. Try again.</p>;
  }

  return (
    <div className="space-y-6">
      {submitted && (
        <div className="flex items-center justify-between p-4 bg-zinc-800 rounded-xl border border-zinc-700">
          <div>
            <p className="text-lg font-bold text-zinc-100">
              Score: {score}/{questions.length}
            </p>
            <p className="text-sm text-zinc-500">
              {Math.round((score / questions.length) * 100)}% correct
            </p>
          </div>
          <Button onClick={reset} variant="outline" size="sm" className="border-zinc-600 text-zinc-300 hover:bg-zinc-700 gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            Retry
          </Button>
        </div>
      )}

      {questions.map((q: { id: number; question: string; options?: string[]; answer: string; explanation?: string }, i: number) => {
        const selected = answers[q.id];
        const isCorrect = selected === q.answer;
        return (
          <div key={q.id} className="p-5 bg-zinc-800/50 border border-zinc-700 rounded-xl">
            <p className="font-medium text-zinc-100 mb-3">
              <span className="text-zinc-500 mr-2">{i + 1}.</span>
              {q.question}
            </p>
            {q.options ? (
              <div className="space-y-2">
                {q.options.map((opt: string, idx: number) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isSelected = selected === letter;
                  const isAnswer = q.answer === letter;
                  let style = "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200";
                  if (submitted && isAnswer) style = "border-green-500/50 bg-green-500/10 text-green-300";
                  else if (submitted && isSelected && !isAnswer) style = "border-red-500/50 bg-red-500/10 text-red-300";
                  else if (isSelected) style = "border-indigo-500 bg-indigo-500/10 text-indigo-300";

                  return (
                    <button
                      key={letter}
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: letter }))}
                      className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-all ${style}`}
                    >
                      <span className="font-medium mr-2">{letter}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {["True", "False"].map((opt) => {
                  const isSelected = selected === opt;
                  const isAnswer = q.answer === opt;
                  let style = "border-zinc-700 text-zinc-400 hover:border-zinc-500";
                  if (submitted && isAnswer) style = "border-green-500/50 bg-green-500/10 text-green-300";
                  else if (submitted && isSelected && !isAnswer) style = "border-red-500/50 bg-red-500/10 text-red-300";
                  else if (isSelected) style = "border-indigo-500 bg-indigo-500/10 text-indigo-300";

                  return (
                    <button key={opt} disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`px-4 py-2 rounded-lg border text-sm transition-all ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
            {submitted && q.explanation && (
              <p className="mt-3 text-xs text-zinc-500 bg-zinc-800 rounded-lg p-2.5 border border-zinc-700">
                {isCorrect ? <CheckCircle className="w-3.5 h-3.5 text-green-400 inline mr-1" /> : <XCircle className="w-3.5 h-3.5 text-red-400 inline mr-1" />}
                {q.explanation}
              </p>
            )}
          </div>
        );
      })}

      {!submitted && questions.length > 0 && (
        <Button
          onClick={() => setSubmitted(true)}
          className="bg-indigo-500 hover:bg-indigo-600 text-white w-full"
          disabled={Object.keys(answers).length < questions.length}
        >
          Submit answers ({Object.keys(answers).length}/{questions.length} answered)
        </Button>
      )}
    </div>
  );
}

function VivaView({ content }: { content: GeneratedContent }) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const questions = content?.questions || content?.viva_questions || content?.vivaQuestions || [];

  function toggleReveal(id: number) {
    setRevealed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const diffColors: Record<string, string> = {
    easy: "bg-green-500/10 text-green-400 border-green-500/20",
    medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    hard: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  if (questions.length === 0) return <p className="text-zinc-500">No questions generated.</p>;

  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-500 mb-4">Click each question to reveal the model answer. Practice saying it out loud.</p>
      {questions.map((q: { id: number; question: string; answer: string; followup?: string; difficulty?: string }, i: number) => (
        <div key={q.id} className="border border-zinc-800 rounded-xl overflow-hidden">
          <button
            onClick={() => toggleReveal(q.id)}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-zinc-800/50 transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className="text-zinc-600 text-sm mt-0.5">{i + 1}.</span>
              <span className="text-zinc-200 font-medium text-sm">{q.question}</span>
            </div>
            <div className="flex items-center gap-2 ml-3 shrink-0">
              {q.difficulty && (
                <Badge className={`text-xs capitalize ${diffColors[q.difficulty] || ""}`}>
                  {q.difficulty}
                </Badge>
              )}
              {revealed.has(q.id) ? (
                <ChevronUp className="w-4 h-4 text-zinc-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-zinc-500" />
              )}
            </div>
          </button>
          {revealed.has(q.id) && (
            <div className="px-4 pb-4 pt-0 space-y-2">
              <div className="bg-zinc-800/60 rounded-lg p-3 text-sm text-zinc-300 leading-relaxed">
                {q.answer}
              </div>
              {q.followup && (
                <div className="flex items-start gap-2 text-xs text-zinc-500">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                  <span>Follow-up: {q.followup}</span>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function FlashcardsView({ content }: { content: GeneratedContent }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const cards = content?.cards || content?.flashcards || content?.flashcard_cards || [];

  if (cards.length === 0) return <p className="text-zinc-500">No flashcards generated.</p>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500 mb-4">Click each card to reveal the answer.</p>
      <div className="grid md:grid-cols-2 gap-3">
        {cards.map((card: { id: number; front: string; back: string; category?: string }) => (
          <button
            key={card.id}
            onClick={() =>
              setFlipped((prev) => {
                const next = new Set(prev);
                next.has(card.id) ? next.delete(card.id) : next.add(card.id);
                return next;
              })
            }
            className={`text-left p-4 rounded-xl border transition-all min-h-[100px] ${
              flipped.has(card.id)
                ? "bg-indigo-500/10 border-indigo-500/30"
                : "bg-zinc-800/50 border-zinc-700 hover:border-zinc-600"
            }`}
          >
            {card.category && (
              <span className="text-xs text-zinc-600 mb-2 block">{card.category}</span>
            )}
            {flipped.has(card.id) ? (
              <p className="text-sm text-indigo-300">{card.back}</p>
            ) : (
              <p className="text-sm text-zinc-200 font-medium">{card.front}</p>
            )}
            <span className="text-xs text-zinc-600 mt-2 block">
              {flipped.has(card.id) ? "Answer" : "Tap to reveal"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ExamClient({ subjects }: { subjects: Subject[] }) {
  const searchParams = useSearchParams();
  const defaultSubject = searchParams.get("subject") || (subjects[0]?.id ?? "");

  const [selectedSubject, setSelectedSubject] = useState(defaultSubject);
  const [activeTab, setActiveTab] = useState("notes");
  const [content, setContent] = useState<GeneratedContent>(null);
  const [loading, setLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");

  const currentSubject = subjects.find((s) => s.id === selectedSubject);

  async function generate(type: string) {
    if (!selectedSubject) {
      toast.error("Select a subject first");
      return;
    }
    setLoading(true);
    setContent(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: type,
          subjectId: selectedSubject,
          subjectName: currentSubject?.name,
          prompt: customPrompt || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        console.log('Generated content:', JSON.stringify(data.content, null, 2))
        setContent(data.content);
        toast.success("Generated successfully");
      } else {
        toast.error(data.error || "Generation failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-50 mb-1">Exam Mode</h1>
        <p className="text-zinc-500 text-sm">Generate notes, quizzes, viva prep, and flashcards from your uploaded material.</p>
      </div>

      {/* Subject + controls */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        {subjects.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <Link href="/dashboard" className="text-indigo-400 hover:underline">Create a subject first</Link>
          </div>
        ) : (
          <Select value={selectedSubject} onValueChange={(v) => { setSelectedSubject(v ?? ''); setContent(null); }}>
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
        )}
      </div>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v ?? 'notes'); setContent(null); }}>
        <TabsList className="bg-zinc-900 border border-zinc-800 mb-6">
          <TabsTrigger value="notes" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            Notes
          </TabsTrigger>
          <TabsTrigger value="quiz" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5">
            <Brain className="w-3.5 h-3.5" />
            Quiz
          </TabsTrigger>
          <TabsTrigger value="viva" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            Viva
          </TabsTrigger>
          <TabsTrigger value="flashcards" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Flashcards
          </TabsTrigger>
        </TabsList>

        {/* Generate panel */}
        {!content && !loading && (
          <div className="mb-6 p-5 bg-zinc-900 border border-zinc-800 rounded-xl">
            <p className="text-sm text-zinc-400 mb-3">
              {activeTab === "notes" && "Generate comprehensive study notes from your uploaded documents."}
              {activeTab === "quiz" && "Generate MCQ and true/false questions. Test yourself before the exam."}
              {activeTab === "viva" && "Generate likely viva questions with model answers for oral exams."}
              {activeTab === "flashcards" && "Generate flashcards for quick recall practice."}
            </p>
            <Textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Optional: Add specific instructions (e.g., 'Focus on Unit 3 only', 'Make questions harder')"
              className="bg-zinc-800 border-zinc-700 text-zinc-200 placeholder:text-zinc-600 text-sm resize-none mb-3"
              rows={2}
            />
            <Button
              onClick={() => generate(activeTab)}
              disabled={loading || !selectedSubject}
              className="bg-indigo-500 hover:bg-indigo-600 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                `Generate ${activeTab}`
              )}
            </Button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            <p className="text-zinc-500 text-sm">Analyzing your documents and generating {activeTab}...</p>
          </div>
        )}

        {content && !loading && (
          <>
            <div className="flex items-center justify-between mb-4">
              <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
                Generated from your documents
              </Badge>
              <Button
                onClick={() => { setContent(null); setCustomPrompt(""); }}
                variant="outline"
                size="sm"
                className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Regenerate
              </Button>
            </div>

            <TabsContent value="notes" className="mt-0">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <NotesView content={content} />
              </div>
            </TabsContent>
            <TabsContent value="quiz" className="mt-0">
              <QuizView content={content} />
            </TabsContent>
            <TabsContent value="viva" className="mt-0">
              <VivaView content={content} />
            </TabsContent>
            <TabsContent value="flashcards" className="mt-0">
              <FlashcardsView content={content} />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
