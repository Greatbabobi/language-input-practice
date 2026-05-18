export type UserId = "student-a" | "student-b" | "student-peter";

export type ReviewSource = "essay-ai" | "upload" | "manual-topic";

export type TopicLevel = 1 | 2 | 3;

export type TrainingModeId = "corpus-review" | "zh-to-en" | "rewrite" | "collocation";

export type CorpusReviewVariant = "timed-cloze" | "timed-typing";

export type PracticeModeId = TrainingModeId | CorpusReviewVariant;

export interface StudentProfile {
  userId: UserId;
  displayName: string;
  roleLabel: string;
  dailyGoal: DailyGoal;
  preferredMinutes: number;
}

export interface DailyGoal {
  minutes: number;
  reviewCards: number;
  zhToEnPrompts: number;
  rewritePrompts: number;
  collocationPrompts: number;
}

export interface TopicNode {
  id: string;
  label: string;
  level: TopicLevel;
  parentId?: string;
  primaryPath: string[];
  overlapTopicIds: string[];
  aliases: string[];
  status: "system" | "personal-alias" | "pending-review";
}

export interface CorpusCard {
  id: string;
  userId: UserId;
  english: string;
  chinese: string;
  primaryTopicId: string;
  overlapTopicIds: string[];
  source: ReviewSource;
  mastery: number;
  argumentUse: string;
  collocations: string[];
  replacements: string[];
  scenario: string;
  aiExercises: GeneratedExercise[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  commonErrors: string[];
  updatedAt: string;
}

export interface GeneratedExercise {
  id: string;
  type: CorpusReviewVariant | "zh-to-en" | "rewrite" | "collocation";
  prompt: string;
  answer: string;
}

export interface ReviewQueueItem {
  id: string;
  userId: UserId;
  source: ReviewSource;
  englishDraft: string;
  chineseDraft: string;
  suggestedPrimaryTopicId: string;
  suggestedOverlapTopicIds: string[];
  personalLabels: string[];
  argumentUse: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export interface PracticeSession {
  id: string;
  userId: UserId;
  mode: PracticeModeId;
  topicId: string;
  corpusCardIds: string[];
  durationSeconds: number;
  accuracy: number;
  wrongItems: string[];
  aiFeedback: string;
  createdAt: string;
}

export interface DeepSeekSettings {
  enabled: boolean;
  apiKey: string;
  model: "deepseek-v4-flash" | "deepseek-v4-pro" | string;
  useCases: {
    corpusExtraction: boolean;
    topicRecommendation: boolean;
    exerciseGeneration: boolean;
    zhToEnFeedback: boolean;
    rewriteFeedback: boolean;
    weakTopicExplanation: boolean;
  };
}

export interface AppState {
  version: 1;
  currentUserId: UserId;
  students: StudentProfile[];
  topics: TopicNode[];
  corpusCards: CorpusCard[];
  reviewQueue: ReviewQueueItem[];
  practiceSessions: PracticeSession[];
  deepSeekSettings: DeepSeekSettings;
}
