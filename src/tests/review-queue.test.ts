import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("review queue page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders all three input sources and confirms a queue item", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(2)").trigger("click");

    expect(wrapper.text()).toContain("作文批改后 AI 抓取");
    expect(wrapper.text()).toContain("用户上传");
    expect(wrapper.text()).toContain("按 topic 手动输入");

    const before = wrapper.text();
    await wrapper.get('[data-testid="confirm-queue-ai-1"]').trigger("click");
    expect(wrapper.text()).not.toBe(before);
    expect(wrapper.text()).toContain("已入库");
  });
});
