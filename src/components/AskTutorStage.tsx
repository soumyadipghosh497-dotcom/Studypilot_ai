import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowRight, BookmarkCheck, BookmarkPlus, Check, Copy, RotateCcw } from "lucide-react";
import type { AcademicLevel, AskTurn } from "../types/study";

interface AskTutorStageProps {
  subject: string;
  level: AcademicLevel;
  turns: AskTurn[];
  isLoading: boolean;
  error: string | null;
  onFollowUp: (question: string) => void;
  onReset: () => void;
  onSave: () => void;
  isSaved: boolean;
  starterQuestion: string;
}

export function AskTutorStage({
  subject,
  level,
  turns,
  isLoading,
  error,
  onFollowUp,
  onReset,
  onSave,
  isSaved,
  starterQuestion,
}: AskTutorStageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  if (turns.length === 0 && !isLoading && !error) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-slate-500">
            Subject Q&amp;A Tutor · {subject} · {level}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            Ask any curriculum question and build understanding step by step.
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
            Enter a homework problem, concept confusion, or exam prompt in the panel on the left.
            Every response includes a structured explanation, a core takeaway, and guided follow-up questions.
          </p>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-3">
              Try a {subject} question now
            </p>
            <button
              type="button"
              onClick={() => onFollowUp(starterQuestion)}
              className="group w-full text-left p-4 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="text-sm font-medium text-slate-800 group-hover:text-sky-900">
                {starterQuestion}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-700 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header bar */}
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/60">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {subject} Study Session
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {level} · <span className="font-mono-tabular">{Math.ceil(turns.length / 2)}</span>{" "}
            {Math.ceil(turns.length / 2) === 1 ? "exchange" : "exchanges"}
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={onSave}
            disabled={turns.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save Session</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {/* Conversation thread */}
      <div className="divide-y divide-slate-200">
        {turns.map((turn) => (
          <div
            key={turn.id}
            className={`px-6 py-6 ${turn.role === "user" ? "bg-slate-50/50" : "bg-white"}`}
          >
            <div className="flex items-center justify-between gap-4 mb-2.5">
              <span className="text-xs font-semibold text-slate-500">
                {turn.role === "user" ? "Your Question" : "Tutor Explanation"} · {turn.timestamp}
              </span>
              {turn.role === "model" && (
                <button
                  type="button"
                  onClick={() => handleCopy(turn.id, turn.text)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors cursor-pointer no-print"
                >
                  {copiedId === turn.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="text-emerald-700 font-medium">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {turn.role === "user" ? (
              <p className="text-base font-medium text-slate-900 leading-relaxed">{turn.text}</p>
            ) : (
              <div>
                <div className="study-prose text-[15px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{turn.text}</ReactMarkdown>
                </div>

                {turn.keyTakeaway && (
                  <div className="mt-5 p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs font-semibold text-sky-800 mb-1">Core Takeaway</p>
                    <p className="text-sm text-slate-800 leading-relaxed">{turn.keyTakeaway}</p>
                  </div>
                )}

                {turn.followUpQuestions && turn.followUpQuestions.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-slate-100 no-print">
                    <p className="text-xs font-medium text-slate-500 mb-2.5">
                      Continue exploring
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {turn.followUpQuestions.map((fq, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={isLoading}
                          onClick={() => onFollowUp(fq)}
                          className="group text-left px-3.5 py-2.5 text-sm text-slate-700 hover:text-sky-900 bg-white hover:bg-sky-50/50 border border-slate-200 hover:border-sky-300 rounded-lg transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-50"
                        >
                          <span>{fq}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-700 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="px-6 py-8 bg-white">
            <p className="text-xs font-medium text-sky-700 mb-3">Preparing explanation...</p>
            <div className="space-y-2.5 max-w-2xl">
              <div className="h-3.5 bg-slate-100 rounded w-11/12 animate-pulse" />
              <div className="h-3.5 bg-slate-100 rounded w-4/5 animate-pulse" />
              <div className="h-3.5 bg-slate-100 rounded w-3/5 animate-pulse" />
            </div>
          </div>
        )}

        {error && (
          <div className="px-6 py-5 bg-rose-50/70 border-t border-rose-200">
            <p className="text-sm font-medium text-rose-800">Unable to complete request</p>
            <p className="text-sm text-rose-700 mt-1">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
