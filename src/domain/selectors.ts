import type { AppState, CorpusCard, ReviewQueueItem, TopicNode, TrainingModeId, UserId } from "./types";

export interface TrainingMode {
  id: TrainingModeId;
  label: string;
  description: string;
}

export interface WeakTopic {
  id: string;
  label: string;
  path: string[];
  reason: string;
}

export function getCurrentStudent(state: AppState) {
  const student = state.students.find((item) => item.userId === state.currentUserId);
  if (!student) throw new Error(`Current student ${state.currentUserId} was not found.`);
  return student;
}

export function getCorpusForStudent(state: AppState, userId: UserId = state.currentUserId): CorpusCard[] {
  return state.corpusCards.filter((card) => card.userId === userId);
}

export function getQueueForStudent(state: AppState, userId: UserId = state.currentUserId): ReviewQueueItem[] {
  return state.reviewQueue.filter((item) => item.userId === userId);
}

export function getTopicById(state: AppState, topicId: string): TopicNode | undefined {
  return state.topics.find((topic) => topic.id === topicId);
}

export function getTrainingModes(): TrainingMode[] {
  return [
    { id: "corpus-review", label: "语料库复习", description: "进入后选择计时填空或计时打字。" },
    { id: "zh-to-en", label: "中译英输出", description: "从中文论点或释义还原英文表达。" },
    { id: "rewrite", label: "改写训练", description: "围绕同一语料训练句式迁移。" },
    { id: "collocation", label: "搭配测试", description: "训练 collocation 和学术表达搭配。" }
  ];
}

export function selectWeakTopic(state: AppState, userId: UserId = state.currentUserId): WeakTopic | undefined {
  const cards = getCorpusForStudent(state, userId);
  const scores = new Map<string, number>();

  for (const card of cards) {
    const masteryPenalty = Math.max(0, 100 - card.mastery);
    scores.set(card.primaryTopicId, (scores.get(card.primaryTopicId) ?? 0) + masteryPenalty);
  }

  for (const session of state.practiceSessions.filter((item) => item.userId === userId)) {
    const errorPenalty = Math.round((1 - session.accuracy) * 100) + session.wrongItems.length * 10;
    scores.set(session.topicId, (scores.get(session.topicId) ?? 0) + errorPenalty);
  }

  const [topicId] = [...scores.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
  if (!topicId) return undefined;
  const topic = getTopicById(state, topicId);
  if (!topic) return undefined;

  return {
    id: topic.id,
    label: topic.label,
    path: topic.primaryPath,
    reason: "根据低熟练度语料和近期错题推导"
  };
}
