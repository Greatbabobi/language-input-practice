import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { afterEach, beforeEach, vi } from "vitest";
import App from "../App.vue";
import stylesheet from "../style.css?raw";

describe("corpus library", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the planet-ring corpus knowledge map", async () => {
    const wrapper = mount(App);
    await wrapper.get('[data-testid="nav-corpus-library"]').trigger("click");
    expect(wrapper.text()).toContain("我的语料库图谱");
    expect(wrapper.find('[data-testid="planet-ring-map"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="active-topic-education"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="active-topic-education"]').classes()).toContain("planet-on-lower-orbit");
    expect(wrapper.findAll(".orbit-topic-on-track").length).toBeGreaterThan(5);
    expect(wrapper.text()).toContain("教育 · 学习品质");
    expect(wrapper.find('[data-testid="level2-branch-learning-quality"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="level2-node-learning-quality"]').classes()).toContain("corpus-level2-node");
    expect(wrapper.find('[data-testid="level3-node-teamwork"]').classes()).toContain("corpus-level3-node");
    expect(wrapper.find(".planet-stem").exists()).toBe(false);
    expect(wrapper.find('[data-testid="branch-line-learning-quality"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="branch-line-learning-quality"]').classes()).toContain("branch-network-spine");
    expect(wrapper.find('[data-testid="level3-node-teamwork"]').classes()).toContain("branch-network-child");
    expect(wrapper.find('[data-testid="topic-training-card"]').exists()).toBe(true);
    expect(wrapper.text()).not.toContain("每张语料卡最多");
  });

  it("animates when switching primary topics from the orbit arrows", async () => {
    vi.useFakeTimers();
    const wrapper = mount(App);
    await wrapper.get('[data-testid="nav-corpus-library"]').trigger("click");
    await wrapper.get('[data-testid="orbit-next"]').trigger("click");
    expect(wrapper.find('[data-testid="planet-ring-map"]').classes()).toContain("is-rotating-counterclockwise");
    expect(wrapper.find('[data-testid="active-topic-education"]').classes()).toContain("is-stationary-during-turn");
    expect(wrapper.find('[data-testid="active-topic-education"]').classes()).not.toContain("is-exiting-counterclockwise");
    expect(wrapper.find('[data-testid="incoming-topic-work"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="orbit-topic-work"]').classes()).not.toContain("will-be-main-topic");
    expect(wrapper.find('[data-testid="orbit-topic-work"]').attributes("data-orbit-role")).toBe("orbit-topic");
    expect(wrapper.find('[data-testid="orbit-topic-environment"]').classes()).toContain("will-be-main-topic");
    expect(wrapper.find('[data-testid="orbit-topic-environment"]').attributes("data-orbit-role")).toBe("candidate-main");
    expect(wrapper.find('[data-testid="orbit-topic-environment"]').attributes("style")).toContain("--to-x: 50%");
    expect(wrapper.find('[data-testid="orbit-topic-civil-life"]').classes()).toContain("is-orbiting-topic");
    expect(wrapper.find('[data-testid="orbit-topic-civil-life"]').attributes("style")).toContain("--from-x");
    expect(wrapper.find('[data-testid="orbit-topic-civil-life"]').attributes("style")).toContain("--to-x");
    expect(wrapper.find('[data-testid="active-topic-work"]').exists()).toBe(false);

    vi.advanceTimersByTime(700);
    await nextTick();
    expect(wrapper.find('[data-testid="orbit-topic-environment"]').classes()).toContain("will-be-main-topic");
    expect(wrapper.find('[data-testid="active-topic-environment"]').exists()).toBe(false);

    vi.advanceTimersByTime(300);
    await nextTick();
    expect(wrapper.find('[data-testid="active-topic-environment"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="active-topic-environment"]').classes()).toContain("is-handoff-transition");
    expect(wrapper.find('[data-testid="handoff-topic-environment"]').exists()).toBe(true);

    vi.advanceTimersByTime(420);
    await nextTick();
    expect(wrapper.find('[data-testid="active-topic-environment"]').classes()).not.toContain("is-handoff-transition");
    expect(wrapper.find('[data-testid="handoff-topic-environment"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="incoming-topic-work"]').exists()).toBe(false);
  });

  it("keeps the third level-three topic in the left column instead of centering odd leftovers", () => {
    expect(stylesheet).not.toContain(".branch-network-child:nth-child(odd):last-child");
    expect(stylesheet).toContain(".branch-network-child:only-child");
  });
});
