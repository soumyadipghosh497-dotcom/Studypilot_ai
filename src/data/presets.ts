import type { AcademicLevel, ExplainStyle, McqDifficulty, StudyToolId } from "../types/study";

export const SUBJECTS = [
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "Computer Science",
  "History",
  "Economics",
  "Literature",
] as const;

export const ACADEMIC_LEVELS: AcademicLevel[] = [
  "High School",
  "Undergraduate",
  "Competitive Exam",
];

export const MCQ_DIFFICULTIES: McqDifficulty[] = [
  "Foundational",
  "Standard",
  "Exam Challenge",
];

export const EXPLAIN_STYLES: { id: ExplainStyle; label: string; summary: string }[] = [
  {
    id: "step-by-step",
    label: "Step-by-Step",
    summary: "Build sequentially from first principles to full mastery.",
  },
  {
    id: "analogy",
    label: "Everyday Analogy",
    summary: "Translate abstract theory into vivid real-world mental models.",
  },
  {
    id: "exam-technical",
    label: "Exam-Ready Rigor",
    summary: "Formal definitions, derivations, and high-scoring terminology.",
  },
  {
    id: "misconceptions",
    label: "Mistake-First",
    summary: "Expose common exam traps and fix conceptual confusions.",
  },
];

export const SUBJECT_SUGGESTIONS: Record<
  string,
  { question: string; topic: string; hardTopic: string }
> = {
  Physics: {
    question: "Why does centripetal acceleration point toward the center even when speed is constant?",
    topic: "Laws of Thermodynamics",
    hardTopic: "Wave-Particle Duality and the Photoelectric Effect",
  },
  Chemistry: {
    question: "How does Le Chatelier's principle predict equilibrium shifts when pressure increases?",
    topic: "Chemical Bonding & Hybridization",
    hardTopic: "SN1 vs SN2 Nucleophilic Substitution Mechanisms",
  },
  Biology: {
    question: "How does the Bohr effect improve oxygen delivery to actively exercising muscles?",
    topic: "Cellular Respiration & ATP Synthesis",
    hardTopic: "DNA Replication Fork & Leading vs Lagging Strand",
  },
  Mathematics: {
    question: "When should I use integration by parts versus u-substitution?",
    topic: "Eigenvalues & Eigenvectors",
    hardTopic: "Bayes' Theorem and Conditional Probability Paradoxes",
  },
  "Computer Science": {
    question: "What is the practical difference between time complexity O(n log n) and O(n^2) in sorting?",
    topic: "Graph Traversal: BFS and DFS",
    hardTopic: "Dynamic Programming: Memoization vs Tabulation",
  },
  History: {
    question: "What were the primary economic and social causes that triggered the French Revolution?",
    topic: "Industrial Revolution in Europe",
    hardTopic: "Treaty of Versailles and Interwar Geopolitics",
  },
  Economics: {
    question: "How do central banks use open market operations to control inflation?",
    topic: "Price Elasticity of Demand & Supply",
    hardTopic: "IS-LM Model and Monetary vs Fiscal Policy Transmission",
  },
  Literature: {
    question: "How does an unreliable narrator alter the reader's interpretation of dramatic irony?",
    topic: "Modernist Narrative Techniques",
    hardTopic: "Tragic Flaw (Hamartia) and Catharsis in Classical Drama",
  },
};

export const HERO_QUICK_STARTS: {
  label: string;
  subject: string;
  prompt: string;
  tool: StudyToolId;
}[] = [
  {
    label: "Short Notes · Cellular Respiration",
    subject: "Biology",
    prompt: "Cellular Respiration & ATP Synthesis",
    tool: "notes",
  },
  {
    label: "MCQ Exam · Newton's Laws of Motion",
    subject: "Physics",
    prompt: "Newton's Laws of Motion and Friction",
    tool: "mcq",
  },
  {
    label: "Deep Explain · Dynamic Programming",
    subject: "Computer Science",
    prompt: "Dynamic Programming: Memoization vs Tabulation",
    tool: "explain",
  },
  {
    label: "Quick Revision · French Revolution",
    subject: "History",
    prompt: "Causes and Phases of the French Revolution",
    tool: "revision",
  },
];
