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
    expect(wrapper.text()).toContain("选择复习方式");
    await wrapper.get('[data-testid="variant-timed-cloze"]').trigger("click");
    expect(wrapper.text()).toContain("计时填空");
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
