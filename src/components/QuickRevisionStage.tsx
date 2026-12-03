import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  XCircle,
} from "lucide-react";
import type { AcademicLevel, QuickRevisionData, RevisionFlashcard } from "../types/study";

interface QuickRevisionStageProps {
  subject: string;
  level: AcademicLevel;
  data: QuickRevisionData | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
  isSaved: boolean;
  onGenerateSample: (topic: string) => void;
  sampleTopic: string;
}

export function QuickRevisionStage({
  subject,
  level,
  data,
  isLoading,
  error,
  onSave,
  isSaved,
  onGenerateSample,
  sampleTopic,
}: QuickRevisionStageProps) {
  const [deck, setDeck] = useState<RevisionFlashcard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [mastered, setMastered] = useState<Record<number, boolean>>({});
  const [rapidAnswers, setRapidAnswers] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (data) {
      setDeck(data.flashcards);
      setCardIndex(0);
      setIsFlipped(false);
      setMastered({});
      setRapidAnswers({});
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <p className="text-xs font-medium text-sky-700 mb-4">
          Assembling flashcards, mnemonics, and rapid-fire drills...
        </p>
        <div className="space-y-5">
          <div className="h-52 bg-slate-100 rounded-xl animate-pulse" />
          <div className="h-4 bg-slate-100 rounded w-3/4 animate-pulse" />
          <div className="h-4 bg-slate-100 rounded w-1/2 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-rose-200 rounded-xl p-8">
        <h3 className="text-base font-semibold text-rose-900">
          Could not generate revision material
        </h3>
        <p className="text-sm text-rose-700 mt-1.5">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-slate-500">
            Quick Revision Studio · {subject} · {level}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">
            High-speed active recall built for the night before an exam.
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
            Enter any chapter or syllabus unit to generate an interactive flashcard deck with
            mastery tracking, a 1-minute high-yield cheat sheet, memory mnemonics, and a
            true-or-false rapid-fire drill.
          </p>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-3">
              Launch a {subject} revision pack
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

  const currentCard = deck[cardIndex];
  const masteredCount = Object.values(mastered).filter(Boolean).length;
  const rapidScore = data.rapidFire.reduce((acc, item, idx) => {
    if (rapidAnswers[idx] === undefined) return acc;
    return rapidAnswers[idx] === item.isTrue ? acc + 1 : acc;
  }, 0);
  const rapidAnswered = Object.keys(rapidAnswers).length;

  const handleShuffle = () => {
    const copy = [...deck];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    setCardIndex(0);
    setIsFlipped(false);
    setMastered({});
  };

  const handleNavigate = (delta: number) => {
    if (deck.length === 0) return;
    setCardIndex((prev) => (prev + delta + deck.length) % deck.length);
    setIsFlipped(false);
  };

  const handleMarkCard = (known: boolean) => {
    setMastered((prev) => ({ ...prev, [cardIndex]: known }));
    if (cardIndex < deck.length - 1) {
      setCardIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {data.subject} · <span className="font-mono-tabular">{deck.length}</span> Flashcards ·{" "}
            <span className="font-mono-tabular">{data.rapidFire.length}</span> Rapid-Fire Prompts
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
            {data.topicTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer no-print"
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>Save Revision Pack</span>
            </>
          )}
        </button>
      </div>

      <div className="px-6 sm:px-8 py-7 space-y-10">
        {/* 01. Active Recall Flashcards */}
        {currentCard && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  01. Active Recall Flashcards
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Card{" "}
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    {cardIndex + 1}/{deck.length}
                  </span>{" "}
                  · Mastered{" "}
                  <span className="font-mono-tabular font-semibold text-emerald-700">
                    {masteredCount}/{deck.length}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer no-print"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle Deck</span>
              </button>
            </div>

            {/* Interactive Card Surface */}
            <button
              type="button"
              onClick={() => setIsFlipped((f) => !f)}
              aria-label={isFlipped ? "Show flashcard front" : "Reveal flashcard answer"}
              className={`w-full min-h-[220px] p-6 sm:p-8 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                isFlipped
                  ? "bg-sky-50/40 border-sky-300"
                  : "bg-slate-50/60 border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-slate-500">
                  {isFlipped ? "Answer" : "Prompt"} · {currentCard.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Click to flip</span>
                </span>
              </div>

              <div className="my-6">
                <p
                  className={`leading-relaxed ${
                    isFlipped
                      ? "text-base sm:text-lg text-slate-900 font-medium"
                      : "font-display text-xl sm:text-2xl text-slate-900 font-semibold"
                  }`}
                >
                  {isFlipped ? currentCard.back : currentCard.front}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {mastered[cardIndex] === true
                    ? "Marked as mastered"
                    : mastered[cardIndex] === false
                      ? "Flagged for another pass"
                      : "Recall before revealing"}
                </span>
                <span className="font-mono-tabular">
                  {String(cardIndex + 1).padStart(2, "0")} / {String(deck.length).padStart(2, "0")}
                </span>
              </div>
            </button>

            {/* Flashcard Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavigate(-1)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate(1)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleMarkCard(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Review Again
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkCard(true)}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 02. 1-Minute High-Yield Cheat Sheet & Mnemonics */}
        <section className="pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-3.5">
              02. One-Minute High-Yield Summary
            </h3>
            <ol className="space-y-3">
              {data.oneMinuteSummary.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-baseline gap-3 text-[15px] text-slate-700 leading-relaxed"
                >
                  <span className="font-mono-tabular text-xs font-semibold text-sky-700 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5">
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-3.5">
              Memory Hooks &amp; Mnemonics
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {data.mnemonics.map((m, idx) => (
                <div key={idx} className="p-4 bg-slate-50/50">
                  <p className="font-mono-tabular text-sm font-semibold text-sky-900">
                    {m.acronymOrHook}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed mt-1">{m.meaning}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 03. Rapid-Fire True/False Drill */}
        {data.rapidFire.length > 0 && (
          <section className="pt-8 border-t border-slate-200">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                03. Rapid-Fire True or False Drill
              </h3>
              <p className="text-xs font-medium text-slate-500">
                Score:{" "}
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {rapidScore}/{rapidAnswered}
                </span>{" "}
                answered
              </p>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {data.rapidFire.map((item, idx) => {
                const chosen = rapidAnswers[idx];
                const isAnswered = chosen !== undefined;
                const isRight = isAnswered && chosen === item.isTrue;

                return (
                  <div key={idx} className="p-4 sm:p-5 bg-white">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed">
                        <span className="font-mono-tabular text-xs text-slate-400 mr-2">
                          0{idx + 1}
                        </span>
                        {item.statement}
                      </p>

                      <div className="flex items-center gap-2 shrink-0 no-print">
                        <button
                          type="button"
                          disabled={isAnswered}
                          onClick={() => setRapidAnswers((prev) => ({ ...prev, [idx]: true }))}
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                            chosen === true
                              ? isRight
                                ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                                : "bg-rose-50 border-rose-400 text-rose-800"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                          }`}
                        >
                          True
                        </button>
                        <button
                          type="button"
                          disabled={isAnswered}
                          onClick={() => setRapidAnswers((prev) => ({ ...prev, [idx]: false }))}
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                            chosen === false
                              ? isRight
                                ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                                : "bg-rose-50 border-rose-400 text-rose-800"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                          }`}
                        >
                          False
                        </button>
                      </div>
                    </div>

                    {isAnswered && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-start gap-2.5">
                        {isRight ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                        )}
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          <span
                            className={`font-semibold mr-1.5 ${
                              isRight ? "text-emerald-800" : "text-rose-800"
                            }`}
                          >
                            {isRight ? "Correct." : `Incorrect — Answer is ${item.isTrue ? "True" : "False"}.`}
                          </span>
                          {item.correction}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
