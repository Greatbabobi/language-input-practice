<script setup lang="ts">
import { computed } from "vue";
import type { WeakTopic } from "../domain/selectors";

const props = defineProps<{
  weakTopic?: WeakTopic;
}>();

const emit = defineEmits<{ startReview: [] }>();

const focusTitle = computed(() => {
  if (!props.weakTopic) return "最近新增语料";
  const [, ...topicPath] = props.weakTopic.path;
  return topicPath.length > 0 ? topicPath.join(" · ") : props.weakTopic.path.join(" · ");
});

const metricColumns = [
  [
    { value: "18", label: "待复习语料" },
    { value: "6", label: "连续训练天数" }
  ],
  [
    { value: "74%", label: "近 7 天正确率" },
    { value: "3", label: "薄弱 topic" }
  ]
];
</script>

<template>
  <section class="daily-focus-panel focus-grid" data-testid="daily-focus-panel">
    <article class="focus-card">
      <h2>今日重点：{{ focusTitle }}</h2>
      <p>建议先做语料库复习，再进行一次中译英输出。当前薄弱点：搭配准确度、句式迁移、论证展开。</p>
      <div class="weak-tags">
        <span class="weak-tag">薄弱 topic</span>
        <span class="weak-tag">近 7 天正确率 62%</span>
        <span class="weak-tag">待复习 8 条</span>
      </div>
      <div class="focus-actions">
        <button data-testid="daily-focus-start" class="primary-btn" type="button" @click="emit('startReview')">开始今日训练</button>
        <button data-testid="daily-focus-weak-only" class="secondary-btn" type="button" @click="emit('startReview')">只练薄弱语料</button>
        <button class="secondary-btn" type="button">换一个 topic</button>
      </div>
    </article>

    <div v-for="column in metricColumns" :key="column[0].label" class="metric-grid">
      <article v-for="stat in column" :key="stat.label" class="metric-card" data-testid="daily-focus-stat">
        <b>{{ stat.value }}</b>
        <span>{{ stat.label }}</span>
      </article>
    </div>
  </section>
</template>
