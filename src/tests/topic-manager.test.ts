import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("topic manager", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders topic management as first-to-second-to-third level mind maps", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="nav-topic-manager"]').trigger("click");
    expect(wrapper.text()).toContain("思维导图");
    expect(wrapper.find('[data-testid="topic-mind-map-education"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="mind-root-education"]').text()).toContain("教育");
    expect(wrapper.find('[data-testid="mind-level2-learning-quality"]').classes()).toContain("mind-level2-node");
    expect(wrapper.find('[data-testid="mind-level3-teamwork"]').classes()).toContain("mind-level3-node");
    expect(wrapper.text()).toContain("调整");
    expect(wrapper.text()).not.toContain("关系网络图");
  });

  it("uses a consistent visual language for level two and level three titles", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="nav-topic-manager"]').trigger("click");
    expect(wrapper.findAll(".mind-level2-node").length).toBeGreaterThan(2);
    expect(wrapper.findAll(".mind-level3-node").length).toBeGreaterThan(4);
    expect(wrapper.text()).toContain("新增一级 topic");
    expect(wrapper.text()).toContain("导入 / 导出");
    expect(wrapper.text()).not.toContain("标签矩阵");
  });
});
