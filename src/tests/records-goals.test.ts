import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("practice records and daily goals", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders practice record page with weak topic and wrong items", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(5)").trigger("click");
    expect(wrapper.text()).toContain("练习记录");
    expect(wrapper.text()).toContain("线上办公");
    expect(wrapper.text()).toContain("commuting stress");
  });

  it("updates daily goal minutes", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(5)").trigger("click");
    await wrapper.get('[data-testid="goal-minutes"]').setValue("40");
    await wrapper.get('[data-testid="save-goal"]').trigger("click");
    expect(wrapper.text()).toContain("40 分钟");
  });
});
