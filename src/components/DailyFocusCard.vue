<script setup lang="ts">
import type { WeakTopic } from "../domain/selectors";

defineProps<{
  weakTopic?: WeakTopic;
}>();

const stats = [
  { value: "18", label: "待复习语料" },
  { value: "74%", label: "近 7 天正确率" },
  { value: "6", label: "连续训练天数" },
  { value: "3", label: "薄弱 topic" }
];
</script>

<template>
  <section class="daily-focus-panel" data-testid="daily-focus-panel">
    <div class="hero-card">
      <div>
        <h2>今日重点：{{ weakTopic ? weakTopic.path.join(" · ") : "最近新增语料" }}</h2>
        <p class="muted">建议先做语料库复习，再进行一次中译英输出。当前薄弱点：搭配准确度、句式迁移。</p>
      </div>
      <div class="hero-actions">
        <button class="primary-btn" type="button">开始今日训练</button>
        <button class="secondary-btn" type="button">只练薄弱语料</button>
      </div>
    </div>

    <div class="focus-stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="focus-stat" data-testid="daily-focus-stat">
        <strong>{{ stat.value }}</strong>
        <span>{{ stat.label }}</span>
      </div>
    </div>
  </section>
</template>
