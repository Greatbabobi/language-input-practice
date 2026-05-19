import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("review queue page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("is nested under my corpus as pending corpus and confirms a queue item", async () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("我的语料库");
    expect(wrapper.text()).toContain("待入库语料");
    expect(wrapper.text()).not.toContain("待整理");

    await wrapper.get('[data-testid="nav-pending-corpus"]').trigger("click");

    expect(wrapper.text()).toContain("待入库语料");
    expect(wrapper.text()).toContain("作文批改后 AI 抓取");
    expect(wrapper.text()).toContain("用户上传");
    expect(wrapper.text()).toContain("按 topic 手动输入");

    const before = wrapper.text();
    await wrapper.get('[data-testid="confirm-queue-ai-1"]').trigger("click");
    expect(wrapper.text()).not.toBe(before);
    expect(wrapper.text()).toContain("已入库");
  });

  it("lets students choose topic paths and AI check overwrites the root topic", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="nav-pending-corpus"]').trigger("click");

    await wrapper.get('[data-testid="root-topic-select"]').setValue("education");
    await wrapper.get('[data-testid="ai-check"]').trigger("click");

    expect((wrapper.get('[data-testid="level-1-select"]').element as HTMLSelectElement).value).toBe("work");
    expect((wrapper.get('[data-testid="root-topic-select"]').element as HTMLSelectElement).value).toBe("work");
    expect((wrapper.get('[data-testid="ai-check"]').element as HTMLButtonElement).disabled).toBe(true);
    expect(wrapper.get('[data-testid="ai-check"]').text()).toContain("60s");
  });
});
