import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("corpus library", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders corpus cards and filters by topic", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(3)").trigger("click");
    expect(wrapper.text()).toContain("Remote work can reduce commuting stress");
    await wrapper.get('[data-testid="topic-filter"]').setValue("teamwork");
    expect(wrapper.text()).toContain("Early exposure to teamwork");
    expect(wrapper.text()).not.toContain("Remote work can reduce commuting stress");
  });
});
