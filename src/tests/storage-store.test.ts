import { beforeEach, describe, expect, it } from "vitest";
import { createInitialAppState } from "../domain/seed";
import { loadAppState, saveAppState, STORAGE_KEY } from "../services/storage";
import { createAppStore } from "../composables/useAppStore";

describe("storage and app store", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loads seed data when storage is empty", () => {
    const state = loadAppState();
    expect(state.currentUserId).toBe("student-peter");
    expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });

  it("persists saved state", () => {
    const state = createInitialAppState();
    state.currentUserId = "student-a";
    saveAppState(state);
    expect(loadAppState().currentUserId).toBe("student-a");
  });

  it("switches students and confirms queue items into corpus", () => {
    const store = createAppStore(createInitialAppState());
    store.switchStudent("student-a");
    expect(store.state.currentUserId).toBe("student-a");

    store.switchStudent("student-peter");
    const initialQueueCount = store.queueForCurrentStudent.value.length;
    const initialCorpusCount = store.corpusForCurrentStudent.value.length;
    store.confirmQueueItem("queue-ai-1");

    expect(store.queueForCurrentStudent.value).toHaveLength(initialQueueCount - 1);
    expect(store.corpusForCurrentStudent.value).toHaveLength(initialCorpusCount + 1);
  });

  it("updates today's goal for the current student", () => {
    const store = createAppStore(createInitialAppState());
    store.updateDailyGoal({ minutes: 40, reviewCards: 12, zhToEnPrompts: 4, rewritePrompts: 2, collocationPrompts: 2 });
    expect(store.currentStudent.value.dailyGoal.minutes).toBe(40);
  });
});
