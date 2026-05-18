import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("topic manager", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders solid primary relationships and dashed overlap relationships", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(4)").trigger("click");
    expect(wrapper.text()).toContain("关系网络图");
    expect(wrapper.find('[data-testid="primary-edge-work-mode"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="overlap-edge-civil-life"]').classes()).toContain("dashed-edge");
  });

  it("uses tag matrix with add and delete controls", async () => {
    const wrapper = mount(App);
    await wrapper.get("button.nav-item:nth-of-type(4)").trigger("click");
    expect(wrapper.text()).toContain("标签矩阵");
    expect(wrapper.text()).toContain("个人标签/别名");
    expect(wrapper.text()).toContain("待审核");
    expect(wrapper.text()).toContain("添加标签");
    expect(wrapper.text()).toContain("删除");
  });
});
