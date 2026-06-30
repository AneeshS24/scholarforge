"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Loader2,
  BookOpen,
  User,
  Bot,
  Sparkles,
  Upload,
} from "lucide-react";
import Link from "next/link";

interface Subject {
  id: string;
  name: string;
  color: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: number;
  loading?: boolean;
}

const QUICK_PROMPTS = [
  "Explain the most important concepts",
  "Give me 10 viva questions",
  "Summarize in bullet points",
  "What are common exam topics?",
  "Create a quick revision sheet",
  "Explain with examples",
];

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
          isUser ? "bg-indigo-500/20" : "bg-zinc-700"
        }`}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-indigo-400" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-zinc-300" />
        )}
      </div>
      <div className={`flex-1 max-w-[80%] ${isUser ? "items-end" : ""}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "bg-indigo-500 text-white rounded-tr-sm ml-auto"
              : "bg-zinc-800 text-zinc-100 rounded-tl-sm"
          }`}
        >
          {msg.loading ? (
            <div className="flex items-center gap-2 text-zinc-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Thinking...</span>
            </div>
          ) : (
            msg.content
          )}
        </div>
        {msg.sources !== undefined && msg.sources > 0 && (
          <div className="flex items-center gap-1.5 mt-1.5 px-1">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span className="text-xs text-zinc-600">
              Based on {msg.sources} source chunk{msg.sources !== 1 ? "s" : ""} from your docs
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ChatClient({ subjects }: { subjects: Subject[] }) {
  const searchParams = useSearchParams();
  const defaultSubject = searchParams.get("subject") || (subjects[0]?.id ?? "");

  const [selectedSubject, setSelectedSubject] = useState(defaultSubject);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentSubject = subjects.find((s) => s.id === selectedSubject);

  const loadHistory = useCallback(async (subjectId: string) => {
    setLoadingHistory(true);
    try {
      const res = await fetch(`/api/chat?subjectId=${subjectId}`);
      const data = await res.json();
      setMessages(
        (data.messages || []).map((m: { id: string; role: "user" | "assistant"; content: string; sources: { id: string; similarity: number }[] }) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          sources: Array.isArray(m.sources) ? m.sources.length : 0,
        }))
      );
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (selectedSubject) loadHistory(selectedSubject);
  }, [selectedSubject, loadHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text?: string) {
    const content = text || input.trim();
    if (!content || !selectedSubject || streaming) return;

    setInput("");
    const userMsg: Message = { id: Date.now().toString(), role: "user", content };
    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: "",
      loading: true,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setStreaming(true);

    try {
      const allMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: allMessages,
          subjectId: selectedSubject,
          subjectName: currentSubject?.name,
        }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";
      let sourcesCount = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.text) {
              fullText += data.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsg.id
                    ? { ...m, content: fullText, loading: false }
                    : m
                )
              );
            }
            if (data.sources !== undefined) {
              sourcesCount = data.sources;
            }
          } catch {}
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: fullText, loading: false, sources: sourcesCount }
            : m
        )
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: "Sorry, something went wrong. Please try again.", loading: false }
            : m
        )
      );
    } finally {
      setStreaming(false);
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-zinc-800/50 px-6 py-3 flex items-center gap-4 shrink-0 bg-zinc-950">
        <Select value={selectedSubject} onValueChange={(v) => setSelectedSubject(v ?? '')}>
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
        {currentSubject && (
          <Link href={`/upload?subject=${selectedSubject}`}>
            <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              Upload docs
            </Button>
          </Link>
        )}
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-6">
        <div className="py-6 space-y-5 max-w-3xl mx-auto">
          {subjects.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <h3 className="text-zinc-400 font-medium mb-2">No subjects yet</h3>
              <p className="text-zinc-600 text-sm mb-4">Create a subject first, then upload your study material.</p>
              <Link href="/dashboard">
                <Button className="bg-indigo-500 hover:bg-indigo-600 text-white">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          ) : loadingHistory ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 text-zinc-600 animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Bot className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-zinc-300 font-semibold mb-1">
                Ask anything about {currentSubject?.name || "your subject"}
              </h3>
              <p className="text-zinc-600 text-sm mb-6">
                Answers will be grounded in your uploaded documents.
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-full text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      {subjects.length > 0 && (
        <div className="border-t border-zinc-800/50 p-4 shrink-0 bg-zinc-950">
          <div className="max-w-3xl mx-auto">
            {/* Quick prompts */}
            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
              {QUICK_PROMPTS.slice(0, 4).map((p) => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  className="shrink-0 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-full text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex gap-2 items-end">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask about ${currentSubject?.name || "your subject"}... (Enter to send, Shift+Enter for newline)`}
                className="bg-zinc-900 border-zinc-700 text-zinc-100 placeholder:text-zinc-600 resize-none focus:border-indigo-500 min-h-[44px] max-h-32"
                rows={1}
                disabled={streaming || !selectedSubject}
              />
              <Button
                onClick={() => sendMessage()}
                disabled={!input.trim() || streaming || !selectedSubject}
                className="bg-indigo-500 hover:bg-indigo-600 text-white shrink-0"
                size="icon"
              >
                {streaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
