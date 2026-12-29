// To add a real paper, convert PDFs offline to JSON first, then add an entry to practiceIndex.ts (or enable author import). Source folder ref: C:\Users\user\Documents\Checkpoint

import { z } from 'zod';

export const EvidenceLinkSchema = z.object({
  paragraphId: z.string().min(1),
  clueText: z.string().min(1),
  note: z.string().min(1),
});

export type EvidenceLink = z.infer<typeof EvidenceLinkSchema>;

export const QuestionTypeSchema = z.enum([
  'mcq',
  'multi_select',
  'short_text',
  'true_false',
  'matching',
  'dropdown',
  'table_notes',
  'theory_writing',
]);

export type QuestionType = z.infer<typeof QuestionTypeSchema>;

export const StructuredFieldSchema = z.object({
  id: z.string().min(1),
  romanLabel: z.string().min(1),
  label: z.string().min(1),
  inputLabels: z.array(z.string()).optional(),
  inputsCount: z.number().int().positive(),
  selfCheckPrompt: z.string().min(1).optional(),
  expectedNotes: z.string().min(1),
});

export type StructuredField = z.infer<typeof StructuredFieldSchema>;

export const MatchingPairSchema = z.object({
  left: z.string().min(1),
  right: z.string().min(1),
});

export const PracticeQuestionSchema = z.object({
  number: z.number().int().positive(),
  type: QuestionTypeSchema,
  questionText: z.string().min(1),
  marks: z.number().int().positive(),
  options: z.array(z.string()).optional(),
  matchingPairs: z.array(MatchingPairSchema).optional(),
  structuredFields: z.array(StructuredFieldSchema).optional(),
  acceptedAnswers: z.array(z.string()).optional(),
  explanation: z.string().min(1),
  hint: z.string().optional(),
  modelAnswer: z.string().optional(),
  selfCheckPrompts: z.array(z.string()).optional(),
  evidenceLinks: z.array(EvidenceLinkSchema),
});

export type PracticeQuestion = z.infer<typeof PracticeQuestionSchema>;

export const PracticeParagraphSchema = z.object({
  id: z.string().min(1),
  heading: z.string().optional(),
  subheading: z.string().optional(),
  text: z.string().min(1),
  glossary: z.string().optional(),
});

export const PracticePaperJSONSchema = z.object({
  id: z.string().min(1),
  paper: z.union([z.literal(1), z.literal(2)]),
  stage: z.string().min(1),
  year: z.number().int().min(2000).max(2100),
  monthLabel: z.string().min(1),
  title: z.string().optional(),
  sourceFiles: z
    .object({
      insert: z.string().optional(),
      questions: z.string().optional(),
      markScheme: z.string().optional(),
    })
    .optional(),
  paragraphs: z.array(PracticeParagraphSchema).min(1),
  questions: z.array(PracticeQuestionSchema).min(1),
});

export type PracticePaperJSON = z.infer<typeof PracticePaperJSONSchema>;

export type FeedbackTiming = 'immediate' | 'at_end';

export interface StudentUnderline {
  id: string;
  paragraphId: string;
  startOffset: number;
  endOffset: number;
  text: string;
}

export interface TheoryDraftState {
  draftText: string;
  checkedItems: string[];
  updatedAt: string;
}

export type StoredQuestionAnswer =
  | string
  | string[]
  | Record<string, string>;

export interface PracticeAttemptState {
  version: 1;
  paperId: string;
  feedbackTiming: FeedbackTiming;
  timingChosen: boolean;
  timedMode: boolean;
  timerChosen: boolean;
  remainingSeconds: number;
  elapsedSeconds: number;
  currentPage: number;
  activeQuestionNumber: number;
  answers: Record<number, StoredQuestionAnswer>;
  checkedQuestionNumbers: number[];
  theoryDrafts: Record<number, TheoryDraftState>;
  studentUnderlines: StudentUnderline[];
  completed: boolean;
  fontSizeScale: 'sm' | 'md' | 'lg';
  updatedAt: string;
}
