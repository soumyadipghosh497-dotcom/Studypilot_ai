export type StudyToolId = 'ask' | 'notes' | 'mcq' | 'explain' | 'revision';

export type AcademicLevel = 'High School' | 'Undergraduate' | 'Competitive Exam';

export type McqDifficulty = 'Foundational' | 'Standard' | 'Exam Challenge';

export type ExplainStyle =
  | 'analogy'
  | 'step-by-step'
  | 'exam-technical'
  | 'misconceptions';

export interface AskTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  keyTakeaway?: string;
  followUpQuestions?: string[];
  timestamp: string;
}

export interface AskResponse {
  answer: string;
  keyTakeaway: string;
  followUpQuestions: string[];
}

export interface StudyNoteSection {
  heading: string;
  points: string[];
}

export interface StudyKeyTerm {
  term: string;
  definition: string;
}

export interface StudyFormula {
  label: string;
  expression: string;
  usage: string;
}

export interface ShortNotesData {
  title: string;
  subject: string;
  level: string;
  estimatedReadMinutes: number;
  overview: string;
  sections: StudyNoteSection[];
  keyTerms: StudyKeyTerm[];
  formulasOrRules: StudyFormula[];
  examTips: string[];
}

export interface McqQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  conceptTested: string;
}

export interface McqExamData {
  examTitle: string;
  subject: string;
  difficulty: string;
  recommendedMinutes: number;
  questions: McqQuestion[];
}

export interface ExplanationStage {
  stageNumber: number;
  title: string;
  explanation: string;
  example: string;
}

export interface CommonMistake {
  misconception: string;
  correction: string;
}

export interface DeepExplanationData {
  topicTitle: string;
  subject: string;
  styleLabel: string;
  oneLineIntuition: string;
  realWorldAnalogy: {
    title: string;
    narrative: string;
  };
  stages: ExplanationStage[];
  commonMistakes: CommonMistake[];
  selfCheck: {
    question: string;
    hint: string;
    answer: string;
  };
}

export interface RevisionFlashcard {
  front: string;
  back: string;
  category: string;
}

export interface RevisionMnemonic {
  acronymOrHook: string;
  meaning: string;
}

export interface RapidFireItem {
  statement: string;
  isTrue: boolean;
  correction: string;
}

export interface QuickRevisionData {
  topicTitle: string;
  subject: string;
  oneMinuteSummary: string[];
  mnemonics: RevisionMnemonic[];
  flashcards: RevisionFlashcard[];
  rapidFire: RapidFireItem[];
}

export type SavedStudyItem =
  | {
      id: string;
      tool: 'notes';
      title: string;
      subject: string;
      savedAt: string;
      payload: ShortNotesData;
    }
  | {
      id: string;
      tool: 'mcq';
      title: string;
      subject: string;
      savedAt: string;
      payload: McqExamData;
    }
  | {
      id: string;
      tool: 'explain';
      title: string;
      subject: string;
      savedAt: string;
      payload: DeepExplanationData;
    }
  | {
      id: string;
      tool: 'revision';
      title: string;
      subject: string;
      savedAt: string;
      payload: QuickRevisionData;
    }
  | {
      id: string;
      tool: 'ask';
      title: string;
      subject: string;
      savedAt: string;
      payload: {
        subject: string;
        level: AcademicLevel;
        turns: AskTurn[];
      };
    };
