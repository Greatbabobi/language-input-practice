import { createInitialAppState } from "../domain/seed";
import {
  getCurrentStudent,
  getCorpusForStudent,
  getQueueForStudent,
  getTrainingModes,
  selectWeakTopic
} from "../domain/selectors";

describe("domain seed and selectors", () => {
  it("creates three students and defaults to Peter", () => {
    const state = createInitialAppState();
    expect(state.students).toHaveLength(3);
    expect(getCurrentStudent(state).displayName).toBe("Peter");
  });

  it("keeps corpus and queue scoped to the active student", () => {
    const state = createInitialAppState();
    expect(getCorpusForStudent(state).every((card) => card.userId === state.currentUserId)).toBe(true);
    expect(getQueueForStudent(state).every((item) => item.userId === state.currentUserId)).toBe(true);
  });

  it("exposes four top-level training modes without English-to-Chinese", () => {
    const modes = getTrainingModes();
    expect(modes.map((mode) => mode.id)).toEqual([
      "corpus-review",
      "zh-to-en",
      "rewrite",
      "collocation"
    ]);
    expect(modes.some((mode) => mode.label.includes("英译中"))).toBe(false);
  });

  it("selects the weak topic from low mastery and recent errors", () => {
    const state = createInitialAppState();
    const weakTopic = selectWeakTopic(state, "student-peter");
    expect(weakTopic?.label).toBe("线上办公");
    expect(weakTopic?.path).toEqual(["工作", "工作方式", "线上办公"]);
  });
});
