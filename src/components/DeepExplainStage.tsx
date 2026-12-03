import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  Eye,
  HelpCircle,
} from "lucide-react";
import type { AcademicLevel, DeepExplanationData, StudyToolId } from "../types/study";

interface DeepExplainStageProps {
  subject: string;
  level: AcademicLevel;
  data: DeepExplanationData | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
  isSaved: boolean;
  onGenerateSample: (topic: string) => void;
  sampleTopic: string;
  onBridgeTool: (tool: StudyToolId, topic: string) => void;
}

export function DeepExplainStage({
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
}: DeepExplainStageProps) {
  const [viewMode, setViewMode] = useState<"guided" | "all">("guided");
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setActiveStageIndex(0);
    setShowHint(false);
    setShowAnswer(false);
  }, [data]);

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <p className="text-xs font-medium text-sky-700 mb-4">
          Breaking down difficult concept into progressive stages...
        </p>
        <div className="space-y-4">
          <div className="h-7 bg-slate-100 rounded w-3/4 animate-pulse" />
          <div className="h-16 bg-slate-100 rounded animate-pulse" />
          <div className="h-32 bg-slate-100 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-rose-200 rounded-xl p-8">
        <h3 className="text-base font-semibold text-rose-900">Could not generate explanation</h3>
        <p className="text-sm text-rose-700 mt-1.5">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-slate-500">
            Difficult Topic Explainer · {subject} · {level}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            Untangle complex topics with clear mental models and guided stages.
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
            Enter a topic that feels overwhelming. Scholara maps it into a one-line intuition,
            a real-world analogy, four progressive stages, common misconceptions to avoid,
            and a self-check prompt.
          </p>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-3">
              Explain a challenging {subject} topic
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

  const totalStages = data.stages.length;
  const clampedStageIndex = Math.min(activeStageIndex, Math.max(totalStages - 1, 0));
  const currentStage = data.stages[clampedStageIndex];

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {data.subject} · {data.styleLabel} ·{" "}
            <span className="font-mono-tabular">{totalStages}</span> Learning Stages
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
            {data.topicTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2 no-print">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode("guided")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "guided"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Step-by-Step
            </button>
            <button
              type="button"
              onClick={() => setViewMode("all")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "all"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Full Outline
            </button>
          </div>

          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save Guide</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="px-6 sm:px-8 py-7 space-y-8">
        {/* Core Intuition + Analogy */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-5 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold text-sky-800 mb-1.5">Core Intuition</p>
            <p className="text-base font-medium text-slate-900 leading-relaxed">
              {data.oneLineIntuition}
            </p>
          </div>

          <div className="lg:col-span-7 p-5 rounded-lg bg-slate-50/50 border border-slate-200">
            <p className="text-xs font-semibold text-slate-600 mb-1.5">
              Real-World Analogy · {data.realWorldAnalogy.title}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {data.realWorldAnalogy.narrative}
            </p>
          </div>
        </section>

        {/* Progressive Learning Stages */}
        <section className="pt-6 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Progressive Concept Breakdown
            </h3>
            {viewMode === "guided" && totalStages > 1 && (
              <div className="flex items-center gap-1.5 no-print">
                {data.stages.map((stage, idx) => (
                  <button
                    key={stage.stageNumber}
                    type="button"
                    onClick={() => setActiveStageIndex(idx)}
                    className={`px-3 py-1.5 text-xs font-mono-tabular font-medium rounded-md transition-colors cursor-pointer ${
                      idx === clampedStageIndex
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    0{stage.stageNumber}
                  </button>
                ))}
              </div>
            )}
          </div>

          {viewMode === "guided" && currentStage ? (
            <div className="border border-slate-200 rounded-xl p-6 bg-white">
              <div className="flex items-baseline justify-between gap-4 mb-3">
                <h4 className="font-display text-xl font-semibold text-slate-900">
                  <span className="font-mono-tabular text-sky-700 text-base mr-2">
                    Stage 0{currentStage.stageNumber}.
                  </span>
                  {currentStage.title}
                </h4>
                <span className="font-mono-tabular text-xs text-slate-500 shrink-0">
                  {clampedStageIndex + 1} / {totalStages}
                </span>
              </div>

              <p className="text-[15px] text-slate-700 leading-relaxed max-w-[70ch]">
                {currentStage.explanation}
              </p>

              <div className="mt-5 p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs font-semibold text-slate-600 mb-1">Concrete Example</p>
                <p className="text-sm text-slate-800 leading-relaxed">{currentStage.example}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4 no-print">
                <button
                  type="button"
                  disabled={clampedStageIndex === 0}
                  onClick={() => setActiveStageIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Stage</span>
                </button>
                <button
                  type="button"
                  disabled={clampedStageIndex >= totalStages - 1}
                  onClick={() => setActiveStageIndex((i) => Math.min(totalStages - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                >
                  <span>Next Stage</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {data.stages.map((stage) => (
                <div key={stage.stageNumber} className="pb-5 border-b border-slate-100 last:border-b-0">
                  <h4 className="font-display text-lg font-semibold text-slate-900">
                    <span className="font-mono-tabular text-sky-700 text-sm mr-2">
                      Stage 0{stage.stageNumber}.
                    </span>
                    {stage.title}
                  </h4>
                  <p className="text-[15px] text-slate-700 leading-relaxed mt-2 max-w-[72ch]">
                    {stage.explanation}
                  </p>
                  <p className="text-sm text-slate-600 mt-2.5">
                    <span className="font-semibold text-slate-800">Example: </span>
                    {stage.example}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Common Misconceptions Table */}
        {data.commonMistakes.length > 0 && (
          <section className="pt-6 border-t border-slate-200">
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-4">
              Common Pitfalls vs. Accurate Principle
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {data.commonMistakes.map((item, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                  <div className="p-4 bg-rose-50/40">
                    <p className="text-xs font-semibold text-rose-800 mb-1">Common Misconception</p>
                    <p className="text-sm text-slate-800 leading-relaxed">{item.misconception}</p>
                  </div>
                  <div className="p-4 bg-emerald-50/35">
                    <p className="text-xs font-semibold text-emerald-800 mb-1">Accurate Understanding</p>
                    <p className="text-sm text-slate-800 leading-relaxed">{item.correction}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Self-Check */}
        <section className="pt-6 border-t border-slate-200">
          <div className="p-5 sm:p-6 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold text-sky-800 mb-1.5">
              Quick Comprehension Self-Check
            </p>
            <p className="text-base font-medium text-slate-900 leading-relaxed">
              {data.selfCheck.question}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5 no-print">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? "Hide Hint" : "Show Hint"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAnswer((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showAnswer ? "Hide Model Answer" : "Reveal Model Answer"}</span>
              </button>
            </div>

            {showHint && (
              <div className="mt-4 p-3.5 rounded-lg bg-white border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 mb-1">Hint</p>
                <p className="text-sm text-slate-700 leading-relaxed">{data.selfCheck.hint}</p>
              </div>
            )}

            {showAnswer && (
              <div className="mt-3 p-3.5 rounded-lg bg-white border border-emerald-200">
                <p className="text-xs font-semibold text-emerald-800 mb-1">Model Answer</p>
                <p className="text-sm text-slate-800 leading-relaxed">{data.selfCheck.answer}</p>
              </div>
            )}
          </div>
        </section>

        {/* Cross-tool bridge */}
        <section className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 no-print">
          <p className="text-xs font-medium text-slate-500">
            Lock in what you just learned
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onBridgeTool("mcq", data.topicTitle)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Test with MCQs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onBridgeTool("notes", data.topicTitle)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Condense into Short Notes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </article>
  );
}
