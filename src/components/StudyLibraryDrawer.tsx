import { useState } from "react";
import { ArrowUpRight, Search, Trash2, X } from "lucide-react";
import type { SavedStudyItem, StudyToolId } from "../types/study";

interface StudyLibraryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: SavedStudyItem[];
  onOpenItem: (item: SavedStudyItem) => void;
  onDeleteItem: (id: string) => void;
}

const TOOL_LABELS: Record<StudyToolId, string> = {
  ask: "Tutor Session",
  notes: "Short Notes",
  mcq: "MCQ Exam",
  explain: "Deep Explain",
  revision: "Quick Revision",
};

const FILTER_OPTIONS: { id: "all" | StudyToolId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "notes", label: "Notes" },
  { id: "mcq", label: "MCQs" },
  { id: "explain", label: "Explain" },
  { id: "revision", label: "Revision" },
  { id: "ask", label: "Tutor" },
];

export function StudyLibraryDrawer({
  isOpen,
  onClose,
  items,
  onOpenItem,
  onDeleteItem,
}: StudyLibraryDrawerProps) {
  const [query, setQuery] = useState("");
  const [toolFilter, setToolFilter] = useState<"all" | StudyToolId>("all");

  if (!isOpen) return null;

  const filtered = items.filter((item) => {
    const matchesTool = toolFilter === "all" || item.tool === toolFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q);
    return matchesTool && matchesQuery;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px] no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Study Library"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Study Library
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-mono-tabular">{items.length}</span> saved{" "}
              {items.length === 1 ? "resource" : "resources"} stored in this browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study library"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter */}
        <div className="px-6 py-4 border-b border-slate-200 space-y-3 bg-slate-50/50">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved notes, exams, topics..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-700"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setToolFilter(opt.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  toolFilter === opt.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Saved Items List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
          {filtered.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-800">
                {items.length === 0 ? "Your library is empty" : "No matching saved items"}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {items.length === 0
                  ? "Generate notes, MCQ exams, deep explanations, or revision flashcards and click Save to keep them here."
                  : "Try clearing your search or switching the category filter."}
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    onOpenItem(item);
                    onClose();
                  }}
                  className="text-left flex-1 min-w-0 cursor-pointer group"
                >
                  <p className="text-xs text-slate-500">
                    {TOOL_LABELS[item.tool]} · {item.subject} · {item.savedAt}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-800 mt-1 truncate">
                    {item.title}
                  </p>
                </button>

                <div className="flex items-center gap-1 shrink-0 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenItem(item);
                      onClose();
                    }}
                    aria-label={`Open ${item.title}`}
                    className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-md transition-colors cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
