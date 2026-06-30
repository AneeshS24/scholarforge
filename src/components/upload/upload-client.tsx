"use client";

import { useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  FileText,
  Image,
  File,
  CheckCircle,
  XCircle,
  Loader2,
  BookOpen,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface Subject {
  id: string;
  name: string;
  color: string;
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  status: "pending" | "uploading" | "done" | "error";
  chunks?: number;
  error?: string;
  progress: number;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ name }: { name: string }) {
  const ext = name.toLowerCase().split(".").pop();
  if (ext === "pdf") return <FileText className="w-5 h-5 text-red-400" />;
  if (["jpg", "jpeg", "png", "webp"].includes(ext || "")) return <Image className="w-5 h-5 text-blue-400" />;
  return <File className="w-5 h-5 text-zinc-400" />;
}

export function UploadClient({ subjects }: { subjects: Subject[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const defaultSubject = searchParams.get("subject") || "";

  const [selectedSubject, setSelectedSubject] = useState(defaultSubject);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dragging, setDragging] = useState(false);

  const addFiles = (newFiles: File[]) => {
    const valid = newFiles.filter((f) => f.size < 20 * 1024 * 1024);
    if (valid.length < newFiles.length) {
      toast.error("Some files exceed 20MB limit and were skipped");
    }
    setFiles((prev) => [
      ...prev,
      ...valid.map((f) => ({
        id: Math.random().toString(36).slice(2),
        name: f.name,
        size: f.size,
        status: "pending" as const,
        progress: 0,
        _file: f,
      })),
    ]);
  };

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      addFiles(Array.from(e.dataTransfer.files));
    },
    []
  );

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files));
    e.target.value = "";
  };

  async function uploadAll() {
    if (!selectedSubject) {
      toast.error("Please select a subject first");
      return;
    }
    const pending = files.filter((f) => f.status === "pending");
    if (pending.length === 0) {
      toast.info("No pending files to upload");
      return;
    }

    for (const fileEntry of pending) {
      const rawFile = (fileEntry as unknown as { _file: File })._file;
      if (!rawFile) continue;

      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileEntry.id ? { ...f, status: "uploading", progress: 30 } : f
        )
      );

      try {
        const formData = new FormData();
        formData.append("file", rawFile);
        formData.append("subjectId", selectedSubject);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();

        if (data.success) {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileEntry.id
                ? { ...f, status: "done", progress: 100, chunks: data.document.chunksCreated }
                : f
            )
          );
          toast.success(`${fileEntry.name} processed (${data.document.chunksCreated} chunks)`);
        } else {
          throw new Error(data.error || "Upload failed");
        }
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileEntry.id
              ? { ...f, status: "error", progress: 0, error: String(err) }
              : f
          )
        );
        toast.error(`Failed: ${fileEntry.name}`);
      }
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-50 mb-1">Upload Study Material</h1>
        <p className="text-zinc-500 text-sm">
          PDFs, Word docs, text files, images — we parse and embed everything for AI-powered search.
        </p>
      </div>

      {/* Subject selector */}
      <div className="mb-6">
        <label className="text-sm text-zinc-400 mb-2 block">Select subject</label>
        {subjects.length === 0 ? (
          <div className="flex items-center gap-3 p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-zinc-500">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            No subjects yet.{" "}
            <Link href="/dashboard" className="text-indigo-400 hover:underline">
              Create one first
            </Link>
          </div>
        ) : (
          <Select value={selectedSubject} onValueChange={(v) => setSelectedSubject(v ?? '')}>
            <SelectTrigger className="bg-zinc-900 border-zinc-700 text-zinc-200 w-full">
              <SelectValue placeholder="Choose a subject..." />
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

      {/* Drop zone */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer mb-6 ${
          dragging
            ? "border-indigo-500 bg-indigo-500/5"
            : "border-zinc-700 hover:border-zinc-600 bg-zinc-900/50"
        }`}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <Upload className={`w-10 h-10 mx-auto mb-3 ${dragging ? "text-indigo-400" : "text-zinc-600"}`} />
        <p className="text-zinc-300 font-medium mb-1">Drop files here or click to browse</p>
        <p className="text-zinc-600 text-sm">PDF, DOCX, TXT, MD, PNG, JPG — up to 20MB each</p>
        <input
          id="file-input"
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.docx,.doc,.txt,.md,.png,.jpg,.jpeg,.webp"
          onChange={onFileInput}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-3 mb-6">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-xl"
            >
              <FileIcon name={file.name} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-zinc-200 truncate font-medium">{file.name}</span>
                  <div className="flex items-center gap-2 ml-2 shrink-0">
                    {file.status === "done" && (
                      <Badge className="bg-green-500/10 text-green-400 border-green-500/20 text-xs">
                        {file.chunks} chunks
                      </Badge>
                    )}
                    {file.status === "uploading" && (
                      <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                    )}
                    {file.status === "done" && <CheckCircle className="w-4 h-4 text-green-400" />}
                    {file.status === "error" && <XCircle className="w-4 h-4 text-red-400" />}
                    {file.status === "pending" && (
                      <button
                        onClick={() => setFiles((prev) => prev.filter((f) => f.id !== file.id))}
                        className="text-zinc-600 hover:text-red-400 transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-600">{formatBytes(file.size)}</span>
                  {file.status === "uploading" && (
                    <Progress value={file.progress} className="h-1 flex-1 bg-zinc-800" />
                  )}
                  {file.status === "error" && (
                    <span className="text-xs text-red-400">{file.error}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload button */}
      <div className="flex gap-3">
        <Button
          onClick={uploadAll}
          disabled={files.filter((f) => f.status === "pending").length === 0 || !selectedSubject}
          className="bg-indigo-500 hover:bg-indigo-600 text-white flex-1"
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload {files.filter((f) => f.status === "pending").length > 0
            ? `${files.filter((f) => f.status === "pending").length} file${files.filter((f) => f.status === "pending").length !== 1 ? "s" : ""}`
            : "files"}
        </Button>
        {files.some((f) => f.status === "done") && (
          <Button
            variant="outline"
            onClick={() => router.push(`/chat${selectedSubject ? `?subject=${selectedSubject}` : ""}`)}
            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
          >
            Start chatting
          </Button>
        )}
      </div>

      {/* Tips */}
      <div className="mt-8 p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl">
        <h4 className="text-sm font-semibold text-indigo-400 mb-2">Tips for best results</h4>
        <ul className="text-xs text-zinc-500 space-y-1">
          <li>• Upload your syllabus first so AI understands your exam scope</li>
          <li>• Include past question papers for better viva and quiz generation</li>
          <li>• Text-based PDFs work best — scanned images have limited extraction</li>
          <li>• You can upload multiple files per subject</li>
        </ul>
      </div>
    </div>
  );
}
