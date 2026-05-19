import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("practice records and daily goals", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders practice records as a history page without goal or error-cause panels", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="nav-practice-records"]').trigger("click");

    expect(wrapper.text()).toContain("练习记录");
    expect(wrapper.text()).toContain("训练走势");
    expect(wrapper.text()).toContain("记录列表");
    expect(wrapper.text()).toContain("薄弱 topic");
    expect(wrapper.text()).toContain("commuting stress");
    expect(wrapper.text()).not.toContain("错因");
    expect(wrapper.text()).not.toContain("今日目标");
    expect(wrapper.text()).not.toContain("本周目标");
    expect(wrapper.text()).not.toContain("错题复练");
  });

  it("highlights a selected practice record without showing details underneath", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="nav-practice-records"]').trigger("click");

    const rows = wrapper.findAll('[data-testid="practice-record-row"]');
    expect(rows.length).toBeGreaterThan(0);
    await rows[0].trigger("click");

    expect(rows[0].classes()).toContain("active");
    expect(wrapper.text()).not.toContain("最近一次详情");
  });
});
