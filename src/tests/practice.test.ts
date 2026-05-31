import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import { scoreCloze, scoreTyping } from "../domain/scoring";
import App from "../App.vue";

describe("practice scoring", () => {
  it("scores cloze and typing attempts", () => {
    expect(scoreCloze(["commuting stress", "self-discipline"], ["commuting stress", "discipline"]).accuracy).toBe(0.5);
    expect(scoreTyping("Remote work can reduce commuting stress.", "Remote work can reduce commuting stress.").accuracy).toBe(1);
  });
});

describe("practice flows", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("opens corpus review and then chooses timed cloze", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="training-corpus-review"]').trigger("click");
    expect(wrapper.text()).toContain("语料库练习设置");
    expect(wrapper.text()).toContain("选择模式");
    expect(wrapper.text()).toContain("默认选中今日薄弱 topic");
    await wrapper.get('[data-testid="review-mode-timed-cloze"]').trigger("click");
    expect(wrapper.text()).not.toContain("本轮进度");
    await wrapper.get('[data-testid="start-corpus-review"]').trigger("click");
    expect(wrapper.text()).toContain("计时填空");
    expect(wrapper.text()).toContain("当前模式：计时填空");
    expect(wrapper.text()).toContain("本条语料");
    expect(wrapper.text()).toContain("最近问题");
    expect(wrapper.text()).toContain("挖主语");
    expect(wrapper.text()).toContain("挖谓语");
    expect(wrapper.text()).toContain("挖宾语");
  });

  it("places configurable review settings beside the start button", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="training-corpus-review"]').trigger("click");
    expect(wrapper.text()).toContain("题目数量");
    expect(wrapper.text()).toContain("单题限时");
    expect(wrapper.text()).toContain("顺序");
    expect(wrapper.text()).not.toContain("答案显示");
    expect(wrapper.text()).not.toContain("本轮 topic");

    const questionCountOptions = wrapper.findAll('[data-testid="setup-question-count"] option').map((option) => option.text());
    expect(questionCountOptions).toEqual(["10", "12", "14", "16", "18"]);

    const orderOptions = wrapper.findAll('[data-testid="setup-order"] option').map((option) => option.text());
    expect(orderOptions).toEqual(["薄弱优先", "正常顺序"]);
  });

  it("does not start timed dictation until the setup start button is clicked", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="training-corpus-review"]').trigger("click");
    await wrapper.get('[data-testid="review-mode-timed-typing"]').trigger("click");
    expect(wrapper.text()).toContain("计时默写");
    expect(wrapper.text()).not.toContain("输入准确率");
    await wrapper.get('[data-testid="start-corpus-review"]').trigger("click");
    expect(wrapper.text()).toContain("计时默写");
    expect(wrapper.text()).toContain("当前模式：计时默写");
    expect(wrapper.text()).toContain("本条语料");
    expect(wrapper.text()).toContain("最近问题");
    expect(wrapper.find("textarea").exists()).toBe(true);
  });

  it("moves corpus review exercises downward one item at a time", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="training-corpus-review"]').trigger("click");
    await wrapper.get('[data-testid="start-corpus-review"]').trigger("click");
    expect(wrapper.text()).toContain("1 / 18");
    expect(wrapper.findAll('[data-testid="completed-practice-item"]')).toHaveLength(0);
    await wrapper.get('[data-testid="practice-submit-next"]').trigger("click");
    expect(wrapper.findAll('[data-testid="completed-practice-item"]')).toHaveLength(1);
    expect(wrapper.text()).toContain("已完成 1 条");
    expect(wrapper.text()).toContain("2 / 18");
    expect(wrapper.text()).toContain("早期接触团队协作");
  });

  it("renders independent zh-to-en, rewrite, and collocation entries", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="training-zh-to-en"]').trigger("click");
    expect(wrapper.text()).toContain("中译英输出");
    await wrapper.get('[data-testid="back-dashboard"]').trigger("click");
    await wrapper.get('[data-testid="training-rewrite"]').trigger("click");
    expect(wrapper.text()).toContain("改写训练");
    await wrapper.get('[data-testid="back-dashboard"]').trigger("click");
    await wrapper.get('[data-testid="training-collocation"]').trigger("click");
    expect(wrapper.text()).toContain("搭配测试");
  });
});
