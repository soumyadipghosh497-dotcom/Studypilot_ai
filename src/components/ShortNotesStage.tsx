import { useState } from "react";
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Copy,
  Printer,
} from "lucide-react";
import type { AcademicLevel, ShortNotesData, StudyToolId } from "../types/study";

interface ShortNotesStageProps {
  subject: string;
  level: AcademicLevel;
  data: ShortNotesData | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
  isSaved: boolean;
  onGenerateSample: (topic: string) => void;
  sampleTopic: string;
  onBridgeTool: (tool: StudyToolId, topic: string) => void;
}

function notesToMarkdown(notes: ShortNotesData): string {
  const lines: string[] = [
    `# ${notes.title}`,
    `${notes.subject} · ${notes.level} · ${notes.estimatedReadMinutes} min read`,
    "",
    notes.overview,
    "",
  ];

  notes.sections.forEach((section, index) => {
    lines.push(`## ${String(index + 1).padStart(2, "0")}. ${section.heading}`);
    section.points.forEach((pt) => lines.push(`- ${pt}`));
    lines.push("");
  });

  if (notes.formulasOrRules.length > 0) {
    lines.push("## Key Formulas & Principles");
    notes.formulasOrRules.forEach((f) =>
      lines.push(`- **${f.label}**: \`${f.expression}\` — ${f.usage}`)
    );
    lines.push("");
  }

  if (notes.keyTerms.length > 0) {
    lines.push("## Essential Vocabulary");
    notes.keyTerms.forEach((kt) => lines.push(`- **${kt.term}**: ${kt.definition}`));
    lines.push("");
  }

  if (notes.examTips.length > 0) {
    lines.push("## Exam Preparation Tips");
    notes.examTips.forEach((tip) => lines.push(`- ${tip}`));
  }

  return lines.join("\n");
}

export function ShortNotesStage({
  subject,
  level,
  data,
  isLoading,
  error,
  onSave,
  isSaved,
  onGenerateSample,
  sampleTopic,
  onBridgeTool,
}: ShortNotesStageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(notesToMarkdown(data));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <p className="text-xs font-medium text-sky-700 mb-4">
          Drafting structured study notes...
        </p>
        <div className="space-y-4">
          <div className="h-7 bg-slate-100 rounded w-2/3 animate-pulse" />
          <div className="h-4 bg-slate-100 rounded w-full animate-pulse" />
          <div className="h-4 bg-slate-100 rounded w-5/6 animate-pulse" />
          <div className="pt-6 space-y-3">
            <div className="h-5 bg-slate-100 rounded w-1/3 animate-pulse" />
            <div className="h-3.5 bg-slate-100 rounded w-11/12 animate-pulse" />
            <div className="h-3.5 bg-slate-100 rounded w-4/5 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-rose-200 rounded-xl p-8">
        <h3 className="text-base font-semibold text-rose-900">Could not generate short notes</h3>
        <p className="text-sm text-rose-700 mt-1.5">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-slate-500">
            Short Notes Generator · {subject} · {level}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            Turn any syllabus chapter into a clean, print-ready study sheet.
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
            Generate structured summaries with numbered conceptual sections, key formulas or
            historical frameworks, essential definitions, and targeted examination tips.
          </p>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-3">
              Generate sample {subject} notes
            </p>
            <button
              type="button"
              onClick={() => onGenerateSample(sampleTopic)}
              className="group w-full text-left p-4 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="text-sm font-medium text-slate-800 group-hover:text-sky-900">
                {sampleTopic}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-700 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Study sheet header */}
      <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {data.subject} · {data.level} ·{" "}
            <span className="font-mono-tabular">{data.estimatedReadMinutes}</span> min read
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
            {data.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Markdown</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Sheet</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save Notes</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="px-6 sm:px-8 py-7 space-y-8">
        {/* Overview */}
        <section>
          <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed max-w-[70ch]">
            {data.overview}
          </p>
        </section>

        {/* Numbered Core Sections */}
        <section className="space-y-6 pt-2 border-t border-slate-100">
          {data.sections.map((section, idx) => (
            <div key={idx} className="pt-4 first:pt-2">
              <h3 className="font-display text-lg font-semibold text-slate-900 flex items-baseline gap-2.5">
                <span className="font-mono-tabular text-sm font-medium text-sky-700">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                <span>{section.heading}</span>
              </h3>
              <ul className="mt-3 space-y-2.5 pl-7 list-disc marker:text-slate-400">
                {section.points.map((point, ptIdx) => (
                  <li key={ptIdx} className="text-[15px] text-slate-700 leading-relaxed">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Formulas or Core Rules */}
        {data.formulasOrRules.length > 0 && (
          <section className="pt-6 border-t border-slate-200">
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-4">
              Key Formulas &amp; Core Principles
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {data.formulasOrRules.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-50/60 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-6"
                >
                  <div className="sm:w-1/3 shrink-0">
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.usage}</p>
                  </div>
                  <code className="font-mono-tabular text-sm font-medium text-sky-900 bg-white border border-slate-200 px-3 py-1.5 rounded-md sm:text-right break-words">
                    {item.expression}
                  </code>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Essential Terms */}
        {data.keyTerms.length > 0 && (
          <section className="pt-6 border-t border-slate-200">
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-4">
              Key Definitions
            </h3>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              {data.keyTerms.map((item, idx) => (
                <div key={idx} className="pb-3 border-b border-slate-100">
                  <dt className="text-sm font-semibold text-slate-900">{item.term}</dt>
                  <dd className="text-sm text-slate-600 leading-relaxed mt-1">
                    {item.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Exam Tips */}
        {data.examTips.length > 0 && (
          <section className="pt-6 border-t border-slate-200">
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-3">
              Examination Tips
            </h3>
            <ol className="space-y-2.5">
              {data.examTips.map((tip, idx) => (
                <li key={idx} className="flex items-baseline gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="font-mono-tabular text-xs font-semibold text-sky-700 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Cross-tool study bridge */}
        <section className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 no-print">
          <p className="text-xs font-medium text-slate-500">
            Next step for mastery on “{data.title}”
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onBridgeTool("mcq", data.title)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Generate Exam MCQs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onBridgeTool("revision", data.title)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Create Quick Revision Pack</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </article>
  );
}
