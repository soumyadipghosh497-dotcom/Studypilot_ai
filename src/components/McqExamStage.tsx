import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Printer,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { AcademicLevel, McqExamData } from "../types/study";

interface McqExamStageProps {
  subject: string;
  level: AcademicLevel;
  data: McqExamData | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
  isSaved: boolean;
  onGenerateSample: (topic: string) => void;
  sampleTopic: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function McqExamStage({
  subject,
  level,
  data,
  isLoading,
  error,
  onSave,
  isSaved,
  onGenerateSample,
  sampleTopic,
}: McqExamStageProps) {
  const [mode, setMode] = useState<"practice" | "exam">("practice");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [filterIncorrectOnly, setFilterIncorrectOnly] = useState(false);

  // Reset attempt state whenever a fresh exam is generated or opened
  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
    setFilterIncorrectOnly(false);
  }, [data]);

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <p className="text-xs font-medium text-sky-700 mb-4">
          Constructing examination questions and distractors...
        </p>
        <div className="space-y-6">
          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-3 pb-5 border-b border-slate-100">
              <div className="h-5 bg-slate-100 rounded w-5/6 animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="h-10 bg-slate-100 rounded animate-pulse" />
                <div className="h-10 bg-slate-100 rounded animate-pulse" />
                <div className="h-10 bg-slate-100 rounded animate-pulse" />
                <div className="h-10 bg-slate-100 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-rose-200 rounded-xl p-8">
        <h3 className="text-base font-semibold text-rose-900">Could not generate MCQ exam</h3>
        <p className="text-sm text-rose-700 mt-1.5">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-slate-500">
            MCQ Examination Builder · {subject} · {level}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            Practice exam-standard multiple-choice questions with full explanations.
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
            Choose a topic, difficulty level, and question count on the left. Switch freely between
            instant Practice Mode and full Exam Mode to test yourself under realistic conditions.
          </p>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-3">
              Generate a sample {subject} MCQ set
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

  const totalQuestions = data.questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = data.questions.reduce((acc, q) => {
    const chosen = selectedAnswers[q.id];
    return chosen === q.correctIndex ? acc + 1 : acc;
  }, 0);
  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const isRevealedForQuestion = (questionId: number) => {
    if (mode === "practice") {
      return selectedAnswers[questionId] !== undefined;
    }
    return submitted;
  };

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (submitted) return;
    if (mode === "practice" && selectedAnswers[questionId] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setFilterIncorrectOnly(false);
  };

  const handleSwitchMode = (nextMode: "practice" | "exam") => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSelectedAnswers({});
    setSubmitted(false);
    setFilterIncorrectOnly(false);
  };

  const showSummary = submitted || (mode === "practice" && answeredCount === totalQuestions && totalQuestions > 0);

  const visibleQuestions = filterIncorrectOnly
    ? data.questions.filter((q) => selectedAnswers[q.id] !== q.correctIndex)
    : data.questions;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Exam Header */}
      <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {data.subject} · {data.difficulty} ·{" "}
            <span className="font-mono-tabular">{totalQuestions}</span> Questions ·{" "}
            <span className="font-mono-tabular">{data.recommendedMinutes}</span> min suggested
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
            {data.examTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => handleSwitchMode("practice")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === "practice"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Practice Mode
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode("exam")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === "exam"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Exam Mode
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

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
                <span>Save Exam</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Progress & Score Summary Strip */}
      <div className="px-6 sm:px-8 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <span className="text-slate-500">Answered: </span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {answeredCount}/{totalQuestions}
            </span>
          </div>
          {(mode === "practice" || submitted) && (
            <div>
              <span className="text-slate-500">Score: </span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {correctCount}/{totalQuestions} ({scorePercent}%)
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {showSummary && correctCount < totalQuestions && (
            <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setFilterIncorrectOnly(false)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !filterIncorrectOnly
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All ({totalQuestions})
              </button>
              <button
                type="button"
                onClick={() => setFilterIncorrectOnly(true)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterIncorrectOnly
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Incorrect ({totalQuestions - correctCount})
              </button>
            </div>
          )}

          {mode === "exam" && !submitted && (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              disabled={answeredCount === 0}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
            >
              Submit Exam
            </button>
          )}

          {(answeredCount > 0 || submitted) && (
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake</span>
            </button>
          )}
        </div>
      </div>

      {/* Questions List */}
      <div className="divide-y divide-slate-200">
        {visibleQuestions.map((q) => {
          const chosen = selectedAnswers[q.id];
          const revealed = isRevealedForQuestion(q.id);
          const isCorrect = chosen === q.correctIndex;

          return (
            <div key={q.id} className="px-6 sm:px-8 py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <p className="text-xs font-medium text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    Question {String(q.id).padStart(2, "0")}
                  </span>{" "}
                  · {q.conceptTested}
                </p>

                {revealed && chosen !== undefined && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      isCorrect ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-base font-medium text-slate-900 leading-relaxed mb-4">
                {q.question}
              </p>

              <div className="grid grid-cols-1 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isChosen = chosen === optIdx;
                  const isRightAnswer = optIdx === q.correctIndex;

                  let optionClasses =
                    "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800";

                  if (revealed) {
                    if (isRightAnswer) {
                      optionClasses =
                        "border-emerald-500 bg-emerald-50/70 text-emerald-950 font-medium";
                    } else if (isChosen && !isRightAnswer) {
                      optionClasses = "border-rose-400 bg-rose-50/70 text-rose-950";
                    } else {
                      optionClasses = "border-slate-200 bg-slate-50/40 text-slate-500";
                    }
                  } else if (isChosen) {
                    optionClasses =
                      "border-sky-700 bg-sky-50/60 text-sky-950 font-medium";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      disabled={revealed}
                      className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-start justify-between gap-4 ${optionClasses} ${
                        revealed ? "cursor-default" : "cursor-pointer"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono-tabular text-xs font-semibold mt-0.5 shrink-0 opacity-75">
                          {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </div>

                      {revealed && isRightAnswer && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 mt-0.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Answer</span>
                        </span>
                      )}
                      {revealed && isChosen && !isRightAnswer && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0 mt-0.5">
                          <XCircle className="w-4 h-4" />
                          <span>Your Choice</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-700 mb-1">Explanation</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
