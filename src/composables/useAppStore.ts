import { computed, reactive } from "vue";
import { getCorpusForStudent, getCurrentStudent, getQueueForStudent, selectWeakTopic } from "../domain/selectors";
import type { AppState, DailyGoal, UserId } from "../domain/types";
import { loadAppState, saveAppState } from "../services/storage";

function cloneState(state: AppState): AppState {
  return JSON.parse(JSON.stringify(state)) as AppState;
}

export function createAppStore(initialState: AppState = loadAppState()) {
  const state = reactive(cloneState(initialState)) as AppState;

  function persist() {
    saveAppState(cloneState(state));
  }

  const currentStudent = computed(() => getCurrentStudent(state));
  const corpusForCurrentStudent = computed(() => getCorpusForStudent(state));
  const queueForCurrentStudent = computed(() => getQueueForStudent(state));
  const weakTopic = computed(() => selectWeakTopic(state));

  function switchStudent(userId: UserId) {
    state.currentUserId = userId;
    persist();
  }

  function updateDailyGoal(goal: DailyGoal) {
    const student = state.students.find((item) => item.userId === state.currentUserId);
    if (!student) throw new Error("当前学生不存在。");
    student.dailyGoal = goal;
    persist();
  }

  function confirmQueueItem(queueItemId: string) {
    const queueItem = state.reviewQueue.find((item) => item.id === queueItemId && item.userId === state.currentUserId);
    if (!queueItem) throw new Error("待整理语料不存在。");

    state.corpusCards.unshift({
      id: `card-${queueItem.id}`,
      userId: queueItem.userId,
      english: queueItem.englishDraft,
      chinese: queueItem.chineseDraft,
      primaryTopicId: queueItem.suggestedPrimaryTopicId,
      overlapTopicIds: queueItem.suggestedOverlapTopicIds,
      source: queueItem.source,
      mastery: 20,
      argumentUse: queueItem.argumentUse,
      collocations: [],
      replacements: [],
      scenario: "",
      aiExercises: [],
      difficulty: queueItem.difficulty,
      commonErrors: [],
      updatedAt: new Date().toISOString()
    });

    state.reviewQueue = state.reviewQueue.filter((item) => item.id !== queueItemId);
    persist();
  }

  function replaceState(nextState: AppState) {
    Object.assign(state, cloneState(nextState));
    persist();
  }

  return {
    state,
    currentStudent,
    corpusForCurrentStudent,
    queueForCurrentStudent,
    weakTopic,
    switchStudent,
    updateDailyGoal,
    confirmQueueItem,
    replaceState,
    persist
  };
}

export type AppStore = ReturnType<typeof createAppStore>;
