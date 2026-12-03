import { GoogleGenAI, Type } from "@google/genai";

const MODEL_NAME = "gemini-4-hydrogen";

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw Object.assign(
      new Error(
        "Gemini API key is not configured. Please check your API key in Settings > Secrets."
      ),
      { status: 500, code: "MISSING_API_KEY" }
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 0;
      const isTransient = status === 503 || status === 500 || status === 504;
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

export function formatGeminiError(error: unknown): { status: number; message: string } {
  const errObj =
    typeof error === "object" && error !== null
      ? (error as { status?: number; message?: string; code?: string })
      : {};
  const rawMessage = errObj.message || String(error || "Unknown error");

  if (
    errObj.code === "MISSING_API_KEY" ||
    rawMessage.includes("API_KEY_INVALID") ||
    rawMessage.includes("PERMISSION_DENIED") ||
    errObj.status === 403
  ) {
    return {
      status: 403,
      message:
        "Unable to authenticate with Gemini API. Please verify your API key in Settings > Secrets.",
    };
  }

  if (rawMessage.includes("RESOURCE_EXHAUSTED") || errObj.status === 429) {
    return {
      status: 429,
      message:
        "API rate limit reached. Please wait a moment and try again, or check your quota in Settings > Secrets.",
    };
  }

  if (rawMessage.includes("NOT_FOUND") || errObj.status === 404) {
    return {
      status: 404,
      message: "The requested Gemini model is currently unavailable. Please try again later.",
    };
  }

  return {
    status: errObj.status && errObj.status >= 400 && errObj.status < 600 ? errObj.status : 500,
    message: rawMessage.slice(0, 300),
  };
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackError: string): T {
  const cleaned = (rawText ?? "").trim();
  if (!cleaned) {
    throw new Error(fallbackError);
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Strip markdown fences if model accidentally wrapped JSON
    const stripped = cleaned
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return JSON.parse(stripped) as T;
  }
}

export async function answerSubjectQuestion(params: {
  subject: string;
  level: string;
  question: string;
  history: { role: "user" | "model"; text: string }[];
}) {
  const ai = getClient();
  const recentHistory = params.history.slice(-8);
  const historyTranscript =
    recentHistory.length > 0
      ? recentHistory
          .map((turn) => `${turn.role === "user" ? "Student" : "Tutor"}: ${turn.text}`)
          .join("\n\n")
      : "No prior conversation.";

  const prompt = `Subject: ${params.subject}
Academic Level: ${params.level}

Conversation History:
${historyTranscript}

Current Student Question:
${params.question}

Provide a clear, accurate, well-structured explanation in Markdown (using headings, bullet points, formulas in inline code or clean Unicode math notation, and concrete worked examples where helpful). Keep the explanation thorough yet focused and directly tailored to a ${params.level} student.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are an expert academic tutor for students. Explain concepts accurately, clearly, and concisely with worked examples when helpful. Always return valid JSON matching the schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: "Detailed, clear Markdown explanation answering the student's question.",
            },
            keyTakeaway: {
              type: Type.STRING,
              description: "A crisp 1-2 sentence core takeaway the student should remember.",
            },
            followUpQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 natural follow-up questions to deepen understanding.",
            },
          },
          required: ["answer", "keyTakeaway", "followUpQuestions"],
        },
      },
    })
  );

  return parseJsonResponse<{
    answer: string;
    keyTakeaway: string;
    followUpQuestions: string[];
  }>(response.text, "Failed to generate tutor answer.");
}

export async function generateShortNotes(params: {
  subject: string;
  topic: string;
  level: string;
  focusArea?: string;
}) {
  const ai = getClient();
  const focusClause = params.focusArea?.trim()
    ? `Specific Focus Area: ${params.focusArea.trim()}`
    : "Cover the core curriculum syllabus for this topic.";

  const prompt = `Create crisp, high-yield short study notes for a ${params.level} student.
Subject: ${params.subject}
Topic: ${params.topic}
${focusClause}

Include:
- A concise 2-3 sentence overview.
- 3 to 5 structured sections with 3-4 sharp, exam-oriented bullet points each.
- 4 to 6 key terms with crisp definitions.
- 2 to 4 key formulas, laws, dates, or core rules (with clear expression and when to use it; if humanities, list foundational principles, dates, or frameworks).
- 3 practical examination tips.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are an academic curriculum writer producing crisp, print-ready short study notes for exam preparation. Avoid fluff; maximize conceptual clarity and factual accuracy.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subject: { type: Type.STRING },
            level: { type: Type.STRING },
            estimatedReadMinutes: { type: Type.INTEGER },
            overview: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  points: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["heading", "points"],
              },
            },
            keyTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING },
                },
                required: ["term", "definition"],
              },
            },
            formulasOrRules: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  expression: { type: Type.STRING },
                  usage: { type: Type.STRING },
                },
                required: ["label", "expression", "usage"],
              },
            },
            examTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "title",
            "subject",
            "level",
            "estimatedReadMinutes",
            "overview",
            "sections",
            "keyTerms",
            "formulasOrRules",
            "examTips",
          ],
        },
      },
    })
  );

  return parseJsonResponse(response.text, "Failed to generate short notes.");
}

export async function generateMcqExam(params: {
  subject: string;
  topic: string;
  difficulty: string;
  count: number;
  level: string;
}) {
  const ai = getClient();
  const safeCount = Math.min(Math.max(Math.round(params.count), 3), 15);

  const prompt = `Create an examination-grade Multiple Choice Question (MCQ) set for a ${params.level} student.
Subject: ${params.subject}
Topic: ${params.topic}
Difficulty: ${params.difficulty}
Number of Questions: ${safeCount}

Requirements:
- Exactly ${safeCount} well-crafted questions numbered 1 through ${safeCount}.
- Each question must have exactly 4 plausible, distinct options (no "All of the above" crutches unless genuinely appropriate).
- Vary the correctIndex (0, 1, 2, or 3) naturally across the exam.
- Provide a clear explanation detailing why the correct answer is right and clarifying the misconception behind distractors.
- Tag each question with a brief conceptTested string (2-4 words).`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are a senior university and board examiner designing rigorous, unambiguous multiple-choice examinations with clear pedagogical explanations.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            examTitle: { type: Type.STRING },
            subject: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            recommendedMinutes: { type: Type.INTEGER },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  conceptTested: { type: Type.STRING },
                },
                required: [
                  "id",
                  "question",
                  "options",
                  "correctIndex",
                  "explanation",
                  "conceptTested",
                ],
              },
            },
          },
          required: ["examTitle", "subject", "difficulty", "recommendedMinutes", "questions"],
        },
      },
    })
  );

  return parseJsonResponse(response.text, "Failed to generate MCQ examination.");
}

export async function generateDeepExplanation(params: {
  subject: string;
  topic: string;
  style: string;
  level: string;
}) {
  const ai = getClient();
  const styleDescriptions: Record<string, string> = {
    analogy: "Everyday Intuition & Real-World Analogies (make abstract mechanics immediately intuitive)",
    "step-by-step": "Progressive First-Principles Breakdown (build cleanly from basics to full concept)",
    "exam-technical": "Exam-Ready Technical Precision (formal definitions, derivations, and scoring keywords)",
    misconceptions: "Mistake-First Clarity (focus heavily on why students get confused and how to avoid traps)",
  };

  const styleGuide = styleDescriptions[params.style] || styleDescriptions["step-by-step"];

  const prompt = `Explain a difficult academic topic clearly for a ${params.level} student.
Subject: ${params.subject}
Difficult Topic: ${params.topic}
Explanation Approach: ${styleGuide}

Structure the explanation into:
1. A crisp one-line intuition capturing the essence of the topic.
2. A memorable real-world analogy with a short title and vivid narrative.
3. 4 progressive learning stages (stageNumber 1 to 4), each with a clear title, focused explanation, and concrete example.
4. 3 common student misconceptions paired with the exact correction.
5. One self-check verification question with a helpful hint and a clear model answer.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are an award-winning professor known for demystifying difficult academic concepts using progressive stages, vivid analogies, and misconception busting.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING },
            subject: { type: Type.STRING },
            styleLabel: { type: Type.STRING },
            oneLineIntuition: { type: Type.STRING },
            realWorldAnalogy: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                narrative: { type: Type.STRING },
              },
              required: ["title", "narrative"],
            },
            stages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stageNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  example: { type: Type.STRING },
                },
                required: ["stageNumber", "title", "explanation", "example"],
              },
            },
            commonMistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  misconception: { type: Type.STRING },
                  correction: { type: Type.STRING },
                },
                required: ["misconception", "correction"],
              },
            },
            selfCheck: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                hint: { type: Type.STRING },
                answer: { type: Type.STRING },
              },
              required: ["question", "hint", "answer"],
            },
          },
          required: [
            "topicTitle",
            "subject",
            "styleLabel",
            "oneLineIntuition",
            "realWorldAnalogy",
            "stages",
            "commonMistakes",
            "selfCheck",
          ],
        },
      },
    })
  );

  return parseJsonResponse(response.text, "Failed to generate topic explanation.");
}

export async function generateQuickRevision(params: {
  subject: string;
  topic: string;
  level: string;
}) {
  const ai = getClient();

  const prompt = `Build a high-speed exam revision kit for a ${params.level} student preparing right before a test.
Subject: ${params.subject}
Topic: ${params.topic}

Include:
1. oneMinuteSummary: Exactly 5 ultra-high-yield bullet points summarizing what is most frequently tested.
2. mnemonics: 2 to 3 crisp memory hooks, acronyms, or mental shortcuts with what they stand for.
3. flashcards: 6 to 8 active-recall flashcards (concise front question/prompt, crisp back answer, and short category label like Definition, Formula, Mechanism, or Application).
4. rapidFire: 5 true-or-false diagnostic statements (mix true and false naturally) with a concise one-sentence correction/justification.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are an exam revision coach specializing in active recall, spaced repetition flashcards, and ultra-concise pre-exam review kits.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING },
            subject: { type: Type.STRING },
            oneMinuteSummary: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            mnemonics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  acronymOrHook: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
                required: ["acronymOrHook", "meaning"],
              },
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
                required: ["front", "back", "category"],
              },
            },
            rapidFire: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  statement: { type: Type.STRING },
                  isTrue: { type: Type.BOOLEAN },
                  correction: { type: Type.STRING },
                },
                required: ["statement", "isTrue", "correction"],
              },
            },
          },
          required: ["topicTitle", "subject", "oneMinuteSummary", "mnemonics", "flashcards", "rapidFire"],
        },
      },
    })
  );

  return parseJsonResponse(response.text, "Failed to generate quick revision material.");
}
