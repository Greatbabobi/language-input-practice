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
    { id: "corpus-review", label: "语料库复习", description: "进入后选择计时填空或计时默写。" },
    { id: "zh-to-en", label: "中译英输出", description: "从中文论点或释义还原英文表达。" },
    { id: "rewrite", label: "改写训练", description: "围绕同一语料训练句式迁移。" },
    { id: "collocation", label: "搭配测试", description: "训练 collocation 和学术表达搭配。" }
  ];
}

export function selectWeakTopic(state: AppState, userId: UserId = state.currentUserId): WeakTopic | undefined {
  const cards = getCorpusForStudent(state, userId);
  const topicIds = new Set(cards.map((card) => card.primaryTopicId));
  const sessionsByTopic = new Map<string, typeof state.practiceSessions>();

  for (const session of state.practiceSessions.filter((item) => item.userId === userId)) {
    topicIds.add(session.topicId);
    sessionsByTopic.set(session.topicId, [...(sessionsByTopic.get(session.topicId) ?? []), session]);
  }

  const candidates = [...topicIds].flatMap((topicId) => {
    const sessions = sessionsByTopic.get(topicId) ?? [];
    if (sessions.length === 0) {
      return [{ topicId, priority: 1, score: 0, reason: "尚未练习，默认判定为薄弱 topic" }];
    }

    const averageAccuracy = sessions.reduce((total, session) => total + session.accuracy, 0) / sessions.length;
    if (averageAccuracy >= 0.6) return [];

    return [
      {
        topicId,
        priority: 2,
        score: 1 - averageAccuracy,
        reason: `练习正确率低于 60%（当前 ${Math.round(averageAccuracy * 100)}%）`
      }
    ];
  });

  const selected = candidates.sort((a, b) => b.priority - a.priority || b.score - a.score)[0];
  if (!selected) return undefined;

  const topicId = selected.topicId;
  const topic = getTopicById(state, topicId);
  if (!topic) return undefined;

  return {
    id: topic.id,
    label: topic.label,
    path: topic.primaryPath,
    reason: selected.reason
  };
}
