import { Bookmark } from "lucide-react";
import type { StudyToolId } from "../types/study";

interface TopBarProps {
  activeTool: StudyToolId;
  onSelectTool: (tool: StudyToolId) => void;
  onResetHome: () => void;
  savedCount: number;
  onOpenLibrary: () => void;
}

const NAV_ITEMS: { id: StudyToolId; label: string }[] = [
  { id: "ask", label: "Ask Tutor" },
  { id: "notes", label: "Short Notes" },
  { id: "mcq", label: "MCQ Exam" },
  { id: "explain", label: "Deep Explain" },
  { id: "revision", label: "Quick Revision" },
];

export function TopBar({
  activeTool,
  onSelectTool,
  onResetHome,
  savedCount,
  onOpenLibrary,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={onResetHome}
          className="font-display text-xl font-semibold tracking-tight text-slate-900 hover:text-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700 rounded-sm"
        >
          Scholara
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Study tools"
          className="hidden md:flex items-center gap-6 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTool(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative h-full flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                  isActive
                    ? "text-sky-800"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <Bookmark className="w-4 h-4" aria-hidden="true" />
            <span>Library</span>
            {savedCount > 0 && (
              <span className="font-mono-tabular text-xs text-slate-300">
                ({savedCount})
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compact single-row scrollable mobile nav */}
      <nav
        aria-label="Study tools mobile"
        className="flex md:hidden items-center gap-5 px-4 border-t border-slate-100 overflow-x-auto h-11"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTool === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTool(item.id)}
              className={`h-full flex items-center text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? "border-sky-700 text-sky-800"
                  : "border-transparent text-slate-600"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
