import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("data actions and settings", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("opens DeepSeek settings and saves model", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="open-settings"]').trigger("click");
    await wrapper.get('[data-testid="deepseek-model"]').setValue("deepseek-v4-pro");
    expect(wrapper.text()).toContain("正式主站必须改为后端代理");
  });

  it("resets local data from top action", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="reset-data"]').trigger("click");
    expect(wrapper.text()).toContain("IELTS 语料练习");
  });
});
