import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Loader2 } from "lucide-react";
import { TopBar } from "./components/TopBar";
import { AskTutorStage } from "./components/AskTutorStage";
import { ShortNotesStage } from "./components/ShortNotesStage";
import { McqExamStage } from "./components/McqExamStage";
import { DeepExplainStage } from "./components/DeepExplainStage";
import { QuickRevisionStage } from "./components/QuickRevisionStage";
import { StudyLibraryDrawer } from "./components/StudyLibraryDrawer";
import {
  ACADEMIC_LEVELS,
  EXPLAIN_STYLES,
  HERO_QUICK_STARTS,
  MCQ_DIFFICULTIES,
  SUBJECTS,
  SUBJECT_SUGGESTIONS,
} from "./data/presets";
import {
  requestAskTutor,
  requestDeepExplanation,
  requestMcqExam,
  requestQuickRevision,
  requestShortNotes,
} from "./lib/api";
import type {
  AcademicLevel,
  AskTurn,
  DeepExplanationData,
  ExplainStyle,
  McqDifficulty,
  McqExamData,
  QuickRevisionData,
  SavedStudyItem,
  ShortNotesData,
  StudyToolId,
} from "./types/study";

const LIBRARY_STORAGE_KEY = "scholara_study_library_v1";
const HERO_IMAGE_PATH = "/src/assets/images/study_desk_editorial_1795818286549.jpg";

function formatShortDate(): string {
  return new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatTime(): string {
  return new Date().toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function App() {
  const [activeTool, setActiveTool] = useState<StudyToolId>("ask");
  const [showOverviewHero, setShowOverviewHero] = useState(true);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  // Shared study context controls
  const [subject, setSubject] = useState<string>("Physics");
  const [customSubject, setCustomSubject] = useState<string>("");
  const [level, setLevel] = useState<AcademicLevel>("High School");

  // Input state per tool
  const [questionInput, setQuestionInput] = useState("");
  const [topicInput, setTopicInput] = useState("");
  const [focusAreaInput, setFocusAreaInput] = useState("");
  const [mcqDifficulty, setMcqDifficulty] = useState<McqDifficulty>("Standard");
  const [mcqCount, setMcqCount] = useState<number>(5);
  const [explainStyle, setExplainStyle] = useState<ExplainStyle>("step-by-step");

  // Generated outputs
  const [askTurns, setAskTurns] = useState<AskTurn[]>([]);
  const [notesData, setNotesData] = useState<ShortNotesData | null>(null);
  const [mcqData, setMcqData] = useState<McqExamData | null>(null);
  const [explainData, setExplainData] = useState<DeepExplanationData | null>(null);
  const [revisionData, setRevisionData] = useState<QuickRevisionData | null>(null);

  // Loading & error state per tool
  const [loadingTool, setLoadingTool] = useState<StudyToolId | null>(null);
  const [errors, setErrors] = useState<Partial<Record<StudyToolId, string | null>>>({});

  // Saved library state
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [savedItems, setSavedItems] = useState<SavedStudyItem[]>(() => {
    try {
      const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const workspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Storage quota or private mode
    }
  }, [savedItems]);

  const effectiveSubject =
    subject === "Custom" ? customSubject.trim() || "General Studies" : subject;

  const suggestion =
    SUBJECT_SUGGESTIONS[effectiveSubject] ?? SUBJECT_SUGGESTIONS["Physics"];

  const scrollToWorkspace = () => {
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleSelectTool = (tool: StudyToolId) => {
    setActiveTool(tool);
    setShowOverviewHero(false);
    scrollToWorkspace();
  };

  const handleAskSubmit = async (overrideQuestion?: string, overrideSubject?: string) => {
    const q = (overrideQuestion ?? questionInput).trim();
    const targetSubject = overrideSubject ?? effectiveSubject;
    if (!q || loadingTool) return;

    setActiveTool("ask");
    setShowOverviewHero(false);
    setErrors((prev) => ({ ...prev, ask: null }));
    setQuestionInput("");

    const userTurn: AskTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
      timestamp: formatTime(),
    };

    const nextHistory = [...askTurns, userTurn];
    setAskTurns(nextHistory);
    setLoadingTool("ask");

    try {
      const result = await requestAskTutor({
        subject: targetSubject,
        level,
        question: q,
        history: askTurns.map((t) => ({ role: t.role, text: t.text })),
      });

      const modelTurn: AskTurn = {
        id: `m-${Date.now()}`,
        role: "model",
        text: result.answer,
        keyTakeaway: result.keyTakeaway,
        followUpQuestions: result.followUpQuestions,
        timestamp: formatTime(),
      };
      setAskTurns([...nextHistory, modelTurn]);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        ask: err instanceof Error ? err.message : "Unable to answer right now.",
      }));
    } finally {
      setLoadingTool(null);
    }
  };

  const handleGenerateNotes = async (overrideTopic?: string, overrideSubject?: string) => {
    const topic = (overrideTopic ?? topicInput).trim();
    const targetSubject = overrideSubject ?? effectiveSubject;
    if (!topic || loadingTool) return;

    setActiveTool("notes");
    setShowOverviewHero(false);
    setTopicInput(topic);
    setErrors((prev) => ({ ...prev, notes: null }));
    setLoadingTool("notes");

    try {
      const result = await requestShortNotes({
        subject: targetSubject,
        topic,
        level,
        focusArea: focusAreaInput,
      });
      setNotesData(result);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        notes: err instanceof Error ? err.message : "Failed to generate notes.",
      }));
    } finally {
      setLoadingTool(null);
    }
  };

  const handleGenerateMcqs = async (overrideTopic?: string, overrideSubject?: string) => {
    const topic = (overrideTopic ?? topicInput).trim();
    const targetSubject = overrideSubject ?? effectiveSubject;
    if (!topic || loadingTool) return;

    setActiveTool("mcq");
    setShowOverviewHero(false);
    setTopicInput(topic);
    setErrors((prev) => ({ ...prev, mcq: null }));
    setLoadingTool("mcq");

    try {
      const result = await requestMcqExam({
        subject: targetSubject,
        topic,
        difficulty: mcqDifficulty,
        count: mcqCount,
        level,
      });
      setMcqData(result);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        mcq: err instanceof Error ? err.message : "Failed to generate MCQ exam.",
      }));
    } finally {
      setLoadingTool(null);
    }
  };

  const handleGenerateExplain = async (overrideTopic?: string, overrideSubject?: string) => {
    const topic = (overrideTopic ?? topicInput).trim();
    const targetSubject = overrideSubject ?? effectiveSubject;
    if (!topic || loadingTool) return;

    setActiveTool("explain");
    setShowOverviewHero(false);
    setTopicInput(topic);
    setErrors((prev) => ({ ...prev, explain: null }));
    setLoadingTool("explain");

    try {
      const result = await requestDeepExplanation({
        subject: targetSubject,
        topic,
        style: explainStyle,
        level,
      });
      setExplainData(result);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        explain: err instanceof Error ? err.message : "Failed to explain topic.",
      }));
    } finally {
      setLoadingTool(null);
    }
  };

  const handleGenerateRevision = async (overrideTopic?: string, overrideSubject?: string) => {
    const topic = (overrideTopic ?? topicInput).trim();
    const targetSubject = overrideSubject ?? effectiveSubject;
    if (!topic || loadingTool) return;

    setActiveTool("revision");
    setShowOverviewHero(false);
    setTopicInput(topic);
    setErrors((prev) => ({ ...prev, revision: null }));
    setLoadingTool("revision");

    try {
      const result = await requestQuickRevision({
        subject: targetSubject,
        topic,
        level,
      });
      setRevisionData(result);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        revision: err instanceof Error ? err.message : "Failed to build revision kit.",
      }));
    } finally {
      setLoadingTool(null);
    }
  };

  const handleBridgeTool = (tool: StudyToolId, nextTopic: string) => {
    setTopicInput(nextTopic);
    if (tool === "mcq") {
      handleGenerateMcqs(nextTopic);
    } else if (tool === "revision") {
      handleGenerateRevision(nextTopic);
    } else if (tool === "notes") {
      handleGenerateNotes(nextTopic);
    } else if (tool === "explain") {
      handleGenerateExplain(nextTopic);
    }
  };

  const handleHeroQuickStart = (item: (typeof HERO_QUICK_STARTS)[number]) => {
    setSubject(item.subject);
    setTopicInput(item.prompt);
    if (item.tool === "notes") handleGenerateNotes(item.prompt, item.subject);
    else if (item.tool === "mcq") handleGenerateMcqs(item.prompt, item.subject);
    else if (item.tool === "explain") handleGenerateExplain(item.prompt, item.subject);
    else if (item.tool === "revision") handleGenerateRevision(item.prompt, item.subject);
    else handleAskSubmit(item.prompt, item.subject);
    scrollToWorkspace();
  };

  const saveItem = (item: SavedStudyItem) => {
    setSavedItems((prev) => {
      const deduped = prev.filter(
        (existing) => !(existing.tool === item.tool && existing.title === item.title)
      );
      return [item, ...deduped].slice(0, 40);
    });
    setSavedNoticeId(`${item.tool}:${item.title}`);
  };

  const handleOpenSavedItem = (item: SavedStudyItem) => {
    setShowOverviewHero(false);
    setActiveTool(item.tool);
    if ((SUBJECTS as readonly string[]).includes(item.subject)) {
      setSubject(item.subject);
    } else {
      setSubject("Custom");
      setCustomSubject(item.subject);
    }

    if (item.tool === "notes") {
      setNotesData(item.payload);
      setTopicInput(item.payload.title);
    } else if (item.tool === "mcq") {
      setMcqData(item.payload);
      setTopicInput(item.payload.examTitle);
    } else if (item.tool === "explain") {
      setExplainData(item.payload);
      setTopicInput(item.payload.topicTitle);
    } else if (item.tool === "revision") {
      setRevisionData(item.payload);
      setTopicInput(item.payload.topicTitle);
    } else if (item.tool === "ask") {
      setAskTurns(item.payload.turns);
      setLevel(item.payload.level);
    }
    scrollToWorkspace();
  };

  const handleDeleteSavedItem = (id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePrimaryFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTool === "ask") handleAskSubmit();
    else if (activeTool === "notes") handleGenerateNotes();
    else if (activeTool === "mcq") handleGenerateMcqs();
    else if (activeTool === "explain") handleGenerateExplain();
    else if (activeTool === "revision") handleGenerateRevision();
  };

  const toolHeadings: Record<StudyToolId, { title: string; buttonLabel: string }> = {
    ask: { title: "Ask a Subject Question", buttonLabel: "Ask Tutor" },
    notes: { title: "Generate Short Notes", buttonLabel: "Create Short Notes" },
    mcq: { title: "Create MCQ Examination", buttonLabel: "Generate MCQ Exam" },
    explain: { title: "Explain a Difficult Topic", buttonLabel: "Explain Topic" },
    revision: { title: "Quick Revision Material", buttonLabel: "Build Revision Pack" },
  };

  const isCurrentBusy = loadingTool !== null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        onResetHome={() => setShowOverviewHero(true)}
        savedCount={savedItems.length}
        onOpenLibrary={() => setLibraryOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Editorial Hero Split (shown on landing, collapses cleanly when studying) */}
        {showOverviewHero && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch no-print">
            <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-7 sm:p-10">
              <div>
                <p className="text-xs font-medium text-sky-800">
                  AI Study Companion · Five Focused Learning Modes
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-900 leading-[1.15] mt-3 max-w-2xl">
                  Understand difficult subjects, test yourself, and revise with clarity.
                </h1>
                <p className="text-slate-600 text-base leading-relaxed mt-4 max-w-[60ch]">
                  Ask curriculum questions, turn chapters into structured short notes, generate
                  examination-ready MCQs, break down tough concepts, and drill active-recall
                  flashcards—all in one focused study workspace.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-3">
                  Jump straight into a study workflow
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {HERO_QUICK_STARTS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={isCurrentBusy}
                      onClick={() => handleHeroQuickStart(item)}
                      className="group text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-50"
                    >
                      <span className="text-xs sm:text-sm font-medium text-slate-800 group-hover:text-sky-900 truncate">
                        {item.label}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-700 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-200 min-h-[260px] lg:min-h-0 bg-slate-200">
              {!heroImageFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Minimalist university study desk with an open grid notebook, geometric diagrams, fountain pen, and compass in morning daylight"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-sky-900 flex items-center justify-center p-8 text-white">
                  <div className="text-center">
                    <BookOpen className="w-10 h-10 mx-auto text-sky-300 mb-3" />
                    <p className="font-display text-xl font-semibold">Scholara Study Studio</p>
                  </div>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent text-white">
                <p className="text-xs font-medium text-sky-200">
                  Q&amp;A · Short Notes · MCQ Exams · Deep Explanations · Flashcards
                </p>
                <p className="font-display text-lg font-medium mt-1">
                  Built for calm, distraction-free exam preparation.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Two-Zone Study Workspace */}
        <section
          ref={workspaceRef}
          aria-label="Active study workspace"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Zone: Control Deck */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl p-6 space-y-6 no-print">
            <div>
              <p className="text-xs font-medium text-sky-800">Workspace Controls</p>
              <h2 className="font-display text-xl font-semibold text-slate-900 mt-1">
                {toolHeadings[activeTool].title}
              </h2>
            </div>

            <form onSubmit={handlePrimaryFormSubmit} className="space-y-5">
              {/* Subject Select */}
              <div>
                <label
                  htmlFor="subject-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Subject
                </label>
                <select
                  id="subject-select"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-sky-700"
                >
                  {SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                  <option value="Custom">Other / Custom Subject</option>
                </select>

                {subject === "Custom" && (
                  <input
                    type="text"
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    placeholder="e.g., Organic Chemistry, World Geography"
                    className="mt-2 w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-700"
                  />
                )}
              </div>

              {/* Academic Level Segmented Selector */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Academic Level
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {ACADEMIC_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors truncate cursor-pointer ${
                        level === lvl
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {lvl === "Competitive Exam" ? "Competitive" : lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tool-specific Inputs */}
              {activeTool === "ask" ? (
                <div>
                  <label
                    htmlFor="question-input"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Your Question
                  </label>
                  <textarea
                    id="question-input"
                    rows={4}
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        handleAskSubmit();
                      }
                    }}
                    placeholder={`Ask anything about ${effectiveSubject}...`}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-700 resize-y"
                  />
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="topic-input"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {activeTool === "explain" ? "Difficult Topic" : "Chapter or Topic"}
                  </label>
                  <input
                    id="topic-input"
                    type="text"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder={
                      activeTool === "explain" ? suggestion.hardTopic : suggestion.topic
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-700"
                  />
                </div>
              )}

              {/* Short Notes optional focus area */}
              {activeTool === "notes" && (
                <div>
                  <label
                    htmlFor="focus-input"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Focus Area <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="focus-input"
                    type="text"
                    value={focusAreaInput}
                    onChange={(e) => setFocusAreaInput(e.target.value)}
                    placeholder="e.g., key equations, numericals, timeline"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-700"
                  />
                </div>
              )}

              {/* MCQ Exam parameters */}
              {activeTool === "mcq" && (
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Difficulty
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                      {MCQ_DIFFICULTIES.map((diff) => (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setMcqDifficulty(diff)}
                          className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors truncate cursor-pointer ${
                            mcqDifficulty === diff
                              ? "bg-white text-slate-900 shadow-xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {diff === "Exam Challenge" ? "Hard" : diff}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label htmlFor="mcq-count-range" className="font-semibold text-slate-700">
                        Question Count
                      </label>
                      <span className="font-mono-tabular font-semibold text-sky-800">
                        {mcqCount} questions
                      </span>
                    </div>
                    <input
                      id="mcq-count-range"
                      type="range"
                      min={3}
                      max={15}
                      step={1}
                      value={mcqCount}
                      onChange={(e) => setMcqCount(Number(e.target.value))}
                      className="w-full accent-sky-700 cursor-pointer"
                    />
                    <div className="flex justify-between font-mono-tabular text-[11px] text-slate-400 mt-0.5">
                      <span>3</span>
                      <span>5</span>
                      <span>10</span>
                      <span>15</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Explain Style parameters */}
              {activeTool === "explain" && (
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Explanation Style
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {EXPLAIN_STYLES.map((style) => {
                      const active = explainStyle === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => setExplainStyle(style.id)}
                          className={`text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            active
                              ? "border-sky-700 bg-sky-50/60 text-sky-950 font-semibold"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {style.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {EXPLAIN_STYLES.find((s) => s.id === explainStyle)?.summary}
                  </p>
                </div>
              )}

              {/* Primary Submit Button */}
              <button
                type="submit"
                disabled={
                  isCurrentBusy ||
                  (activeTool === "ask" ? !questionInput.trim() : !topicInput.trim())
                }
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingTool === activeTool ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <span>{toolHeadings[activeTool].buttonLabel}</span>
                )}
              </button>
            </form>

            {/* Quick sample fill */}
            <div className="pt-5 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-2">
                Suggested {effectiveSubject} prompt
              </p>
              <button
                type="button"
                onClick={() => {
                  if (activeTool === "ask") {
                    setQuestionInput(suggestion.question);
                  } else if (activeTool === "explain") {
                    setTopicInput(suggestion.hardTopic);
                  } else {
                    setTopicInput(suggestion.topic);
                  }
                }}
                className="w-full text-left text-xs text-sky-800 hover:text-sky-950 underline underline-offset-4 decoration-sky-300 hover:decoration-sky-700 transition-colors cursor-pointer leading-relaxed"
              >
                {activeTool === "ask"
                  ? suggestion.question
                  : activeTool === "explain"
                    ? suggestion.hardTopic
                    : suggestion.topic}
              </button>
            </div>
          </aside>

          {/* Right Zone: Active Study Stage */}
          <div className="lg:col-span-8 min-w-0">
            {activeTool === "ask" && (
              <AskTutorStage
                subject={effectiveSubject}
                level={level}
                turns={askTurns}
                isLoading={loadingTool === "ask"}
                error={errors.ask ?? null}
                onFollowUp={(q) => handleAskSubmit(q)}
                onReset={() => {
                  setAskTurns([]);
                  setErrors((prev) => ({ ...prev, ask: null }));
                }}
                onSave={() => {
                  if (askTurns.length === 0) return;
                  const firstQuestion =
                    askTurns.find((t) => t.role === "user")?.text ?? `${effectiveSubject} Session`;
                  const title =
                    firstQuestion.length > 68
                      ? `${firstQuestion.slice(0, 68)}...`
                      : firstQuestion;
                  saveItem({
                    id: `ask-${Date.now()}`,
                    tool: "ask",
                    title,
                    subject: effectiveSubject,
                    savedAt: formatShortDate(),
                    payload: { subject: effectiveSubject, level, turns: askTurns },
                  });
                }}
                isSaved={
                  askTurns.length > 0 &&
                  savedNoticeId?.startsWith("ask:") === true &&
                  savedItems.some((item) => item.tool === "ask")
                }
                starterQuestion={suggestion.question}
              />
            )}

            {activeTool === "notes" && (
              <ShortNotesStage
                subject={effectiveSubject}
                level={level}
                data={notesData}
                isLoading={loadingTool === "notes"}
                error={errors.notes ?? null}
                onSave={() => {
                  if (!notesData) return;
                  saveItem({
                    id: `notes-${Date.now()}`,
                    tool: "notes",
                    title: notesData.title,
                    subject: notesData.subject,
                    savedAt: formatShortDate(),
                    payload: notesData,
                  });
                }}
                isSaved={
                  notesData !== null && savedNoticeId === `notes:${notesData.title}`
                }
                onGenerateSample={(topic) => handleGenerateNotes(topic)}
                sampleTopic={suggestion.topic}
                onBridgeTool={handleBridgeTool}
              />
            )}

            {activeTool === "mcq" && (
              <McqExamStage
                subject={effectiveSubject}
                level={level}
                data={mcqData}
                isLoading={loadingTool === "mcq"}
                error={errors.mcq ?? null}
                onSave={() => {
                  if (!mcqData) return;
                  saveItem({
                    id: `mcq-${Date.now()}`,
                    tool: "mcq",
                    title: mcqData.examTitle,
                    subject: mcqData.subject,
                    savedAt: formatShortDate(),
                    payload: mcqData,
                  });
                }}
                isSaved={mcqData !== null && savedNoticeId === `mcq:${mcqData.examTitle}`}
                onGenerateSample={(topic) => handleGenerateMcqs(topic)}
                sampleTopic={suggestion.topic}
              />
            )}

            {activeTool === "explain" && (
              <DeepExplainStage
                subject={effectiveSubject}
                level={level}
                data={explainData}
                isLoading={loadingTool === "explain"}
                error={errors.explain ?? null}
                onSave={() => {
                  if (!explainData) return;
                  saveItem({
                    id: `explain-${Date.now()}`,
                    tool: "explain",
                    title: explainData.topicTitle,
                    subject: explainData.subject,
                    savedAt: formatShortDate(),
                    payload: explainData,
                  });
                }}
                isSaved={
                  explainData !== null && savedNoticeId === `explain:${explainData.topicTitle}`
                }
                onGenerateSample={(topic) => handleGenerateExplain(topic)}
                sampleTopic={suggestion.hardTopic}
                onBridgeTool={handleBridgeTool}
              />
            )}

            {activeTool === "revision" && (
              <QuickRevisionStage
                subject={effectiveSubject}
                level={level}
                data={revisionData}
                isLoading={loadingTool === "revision"}
                error={errors.revision ?? null}
                onSave={() => {
                  if (!revisionData) return;
                  saveItem({
                    id: `revision-${Date.now()}`,
                    tool: "revision",
                    title: revisionData.topicTitle,
                    subject: revisionData.subject,
                    savedAt: formatShortDate(),
                    payload: revisionData,
                  });
                }}
                isSaved={
                  revisionData !== null && savedNoticeId === `revision:${revisionData.topicTitle}`
                }
                onGenerateSample={(topic) => handleGenerateRevision(topic)}
                sampleTopic={suggestion.topic}
              />
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            Scholara · Academic Study Companion
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleSelectTool("ask")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Ask Tutor
            </button>
            <button
              type="button"
              onClick={() => handleSelectTool("notes")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Short Notes
            </button>
            <button
              type="button"
              onClick={() => handleSelectTool("mcq")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              MCQ Exam
            </button>
            <button
              type="button"
              onClick={() => handleSelectTool("explain")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Deep Explain
            </button>
            <button
              type="button"
              onClick={() => handleSelectTool("revision")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Quick Revision
            </button>
          </div>
        </div>
      </footer>

      <StudyLibraryDrawer
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        items={savedItems}
        onOpenItem={handleOpenSavedItem}
        onDeleteItem={handleDeleteSavedItem}
      />
    </div>
  );
}
