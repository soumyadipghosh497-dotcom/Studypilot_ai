import type {
  AcademicLevel,
  AskResponse,
  DeepExplanationData,
  ExplainStyle,
  McqDifficulty,
  McqExamData,
  QuickRevisionData,
  ShortNotesData,
} from "../types/study";

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof payload?.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return payload as T;
}

export function requestAskTutor(params: {
  subject: string;
  level: AcademicLevel;
  question: string;
  history: { role: "user" | "model"; text: string }[];
}) {
  return postJson<AskResponse>("/api/study/ask", params);
}

export function requestShortNotes(params: {
  subject: string;
  topic: string;
  level: AcademicLevel;
  focusArea?: string;
}) {
  return postJson<ShortNotesData>("/api/study/notes", params);
}

export function requestMcqExam(params: {
  subject: string;
  topic: string;
  difficulty: McqDifficulty;
  count: number;
  level: AcademicLevel;
}) {
  return postJson<McqExamData>("/api/study/mcqs", params);
}

export function requestDeepExplanation(params: {
  subject: string;
  topic: string;
  style: ExplainStyle;
  level: AcademicLevel;
}) {
  return postJson<DeepExplanationData>("/api/study/explain", params);
}

export function requestQuickRevision(params: {
  subject: string;
  topic: string;
  level: AcademicLevel;
}) {
  return postJson<QuickRevisionData>("/api/study/revision", params);
}
