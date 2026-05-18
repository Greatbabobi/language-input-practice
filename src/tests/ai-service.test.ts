import { describe, expect, it, vi } from "vitest";
import { createInitialAppState } from "../domain/seed";
import { enhanceQueueItem, generateCollocationExercise, scoreZhToEnAnswer } from "../services/aiService";

describe("aiService", () => {
  it("uses mock output when DeepSeek is disabled", async () => {
    const state = createInitialAppState();
    const item = state.reviewQueue[0];
    const result = await enhanceQueueItem(item, state.topics, state.deepSeekSettings);
    expect(result.chinese).toContain("远程办公");
    expect(result.primaryTopicId).toBe("remote-work");
  });

  it("calls DeepSeek when enabled and parses JSON content", async () => {
    const state = createInitialAppState();
    state.deepSeekSettings.enabled = true;
    state.deepSeekSettings.apiKey = "sk-local-test";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                score: 82,
                feedback: "表达准确，注意搭配。",
                missingPoints: ["self-discipline"],
                improvedAnswer: "Remote work can reduce commuting stress."
              })
            }
          }
        ]
      })
    });

    const result = await scoreZhToEnAnswer(
      "远程办公可以减少通勤压力。",
      "Remote work can reduce commuting stress.",
      state.deepSeekSettings,
      fetchMock
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.deepseek.com/chat/completions",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer sk-local-test" })
      })
    );
    expect(result.score).toBe(82);
  });

  it("returns mock fallback when DeepSeek request fails", async () => {
    const state = createInitialAppState();
    state.deepSeekSettings.enabled = true;
    state.deepSeekSettings.apiKey = "sk-local-test";
    const failingFetch = vi.fn().mockRejectedValue(new Error("network error"));
    const result = await generateCollocationExercise(state.corpusCards[0], state.deepSeekSettings, failingFetch);
    expect(result.prompt).toContain("选择正确搭配");
    expect(result.usedMock).toBe(true);
  });
});
