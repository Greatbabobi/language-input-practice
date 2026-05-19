import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import App from "../App.vue";

describe("dashboard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders training-first dashboard with four 2x2 entries", () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("今日重点");
    expect(wrapper.text()).toContain("工作 · 工作方式 · 线上办公");
    expect(wrapper.text()).toContain("语料库复习");
    expect(wrapper.text()).toContain("中译英输出");
    expect(wrapper.text()).toContain("改写训练");
    expect(wrapper.text()).toContain("搭配测试");
    expect(wrapper.text()).not.toContain("英译中");
  });

  it("matches the preview-style daily focus header and stat grid", () => {
    const wrapper = mount(App);
    expect(wrapper.find('[data-testid="dashboard-title-row"]').text()).toContain("今日训练");
    expect(wrapper.find('[data-testid="dashboard-title-row"]').text()).toContain("根据错题、薄弱 topic 和待复习语料生成");
    expect(wrapper.find('[data-testid="daily-focus-panel"]').exists()).toBe(true);
    expect(wrapper.findAll('[data-testid="daily-focus-stat"]')).toHaveLength(4);
    expect(wrapper.text()).toContain("待复习语料");
    expect(wrapper.text()).toContain("近 7 天正确率");
    expect(wrapper.text()).toContain("连续训练天数");
    expect(wrapper.text()).toContain("薄弱 topic");
  });

  it("shows right rail review queue and daily goal progress", () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("待入库语料");
    expect(wrapper.text()).toContain("今日目标");
    expect(wrapper.text()).toContain("可自行设置");
  });

  it("keeps the review queue tall, sticky, and internally scrollable", () => {
    const wrapper = mount(App);
    expect(wrapper.find('[data-testid="right-rail"]').classes()).toContain("sticky-rail");
    expect(wrapper.find('[data-testid="review-queue-card"]').classes()).toContain("review-scroll-card");
    expect(wrapper.find('[data-testid="review-queue-list"]').classes()).toContain("review-scroll-list");
  });

  it("switches visible student profile", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="student-select"]').setValue("student-a");
    expect(wrapper.text()).toContain("当前学生：Student A");
  });
});
