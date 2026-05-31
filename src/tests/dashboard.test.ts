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
    expect(wrapper.text()).toContain("今日重点：工作方式 · 线上办公");
    expect(wrapper.text()).toContain("语料库复习");
    expect(wrapper.text()).toContain("中译英输出");
    expect(wrapper.text()).toContain("改写训练");
    expect(wrapper.text()).toContain("搭配测试");
    expect(wrapper.text()).not.toContain("英译中");
  });

  it("matches the preview-style daily focus header and stat grid", () => {
    const wrapper = mount(App);
    expect(wrapper.find('[data-testid="dashboard-title-row"]').text()).toContain("今日训练");
    expect(wrapper.find('[data-testid="dashboard-title-row"]').text()).toContain("根据错题、薄弱 topic 和待复习语料生成。");
    expect(wrapper.find('[data-testid="day-switcher"]').text()).toContain("‹ 昨天");
    expect(wrapper.find('[data-testid="day-switcher"]').text()).toContain("2026-05-19");
    expect(wrapper.find('[data-testid="day-switcher"]').text()).toContain("明天 ›");
    expect(wrapper.find('[data-testid="daily-focus-panel"]').exists()).toBe(true);
    expect(wrapper.findAll('[data-testid="daily-focus-stat"]')).toHaveLength(4);
    expect(wrapper.text()).toContain("薄弱 topic");
    expect(wrapper.text()).toContain("近 7 天正确率 62%");
    expect(wrapper.text()).toContain("待复习 8 条");
    expect(wrapper.text()).toContain("换一个 topic");
    expect(wrapper.text()).toContain("待复习语料");
    expect(wrapper.text()).toContain("近 7 天正确率");
    expect(wrapper.text()).toContain("连续训练天数");
    expect(wrapper.text()).toContain("论证展开");
  });

  it("matches the preview-style practice entry cards", () => {
    const wrapper = mount(App);
    expect(wrapper.find('[data-testid="training-grid"]').classes()).toContain("practice-grid");
    expect(wrapper.text()).toContain("4 个入口；语料库复习进入后选择填空或打字");
    expect(wrapper.text()).toContain("推荐先做");
    expect(wrapper.text()).toContain("迁移表达");
    expect(wrapper.text()).toContain("句式迁移");
    expect(wrapper.text()).toContain("collocation");
    expect(wrapper.text()).toContain("复习已收入语料库的句子，进入后选择计时填空或计时打字。");
    expect(wrapper.get('[data-testid="training-collocation"]').text()).toBe("开始测试");
  });

  it("opens corpus review setup from today's weak-topic training focus", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="daily-focus-start"]').trigger("click");
    expect(wrapper.text()).toContain("语料库练习设置");
    expect(wrapper.text()).toContain("默认选中今日薄弱 topic");
    expect(wrapper.text()).toContain("工作方式 · 线上办公");
    expect(wrapper.text()).toContain("题目数量");
    expect(wrapper.text()).toContain("选择模式");
    expect(wrapper.text()).not.toContain("答案显示");
    expect(wrapper.text()).not.toContain("本轮 topic");
    expect(wrapper.find('[data-testid="start-corpus-review"]').exists()).toBe(true);
    expect(wrapper.text()).not.toContain("本轮进度");
  });

  it("shows right rail review queue and daily goal progress", () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("待入库语料");
    expect(wrapper.text()).toContain("6 条");
    expect(wrapper.findAll('[data-testid="dashboard-queue-item"]')).toHaveLength(6);
    expect(wrapper.text()).toContain("今日目标");
    expect(wrapper.text()).toContain("自行设置");
    expect(wrapper.text()).toContain("已完成");
  });

  it("keeps the review queue tall, sticky, and internally scrollable", () => {
    const wrapper = mount(App);
    expect(wrapper.find('[data-testid="right-rail"]').classes()).toContain("sticky-rail");
    expect(wrapper.find('[data-testid="review-queue-card"]').classes()).toContain("rail-section");
    expect(wrapper.find('[data-testid="review-queue-list"]').classes()).toContain("queue-list");
  });

  it("shows preview-style daily training records", () => {
    const wrapper = mount(App);
    const table = wrapper.get('[data-testid="today-record-table"]');
    expect(table.text()).toContain("09:20");
    expect(table.text()).toContain("语料库复习");
    expect(table.text()).toContain("工作方式 · 线上办公");
    expect(table.text()).toContain("8 / 10 条");
    expect(table.text()).toContain("已完成");
  });

  it("switches visible student profile", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="student-select"]').setValue("student-a");
    expect(wrapper.text()).toContain("当前学生：Student A");
  });
});
