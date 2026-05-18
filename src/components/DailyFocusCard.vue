<script setup lang="ts">
import type { WeakTopic } from "../domain/selectors";

defineProps<{
  weakTopic?: WeakTopic;
}>();
</script>

<template>
  <section class="hero-card">
    <div>
      <p class="eyebrow">今日重点</p>
      <h2>{{ weakTopic ? weakTopic.path.join(" · ") : "最近新增语料" }}</h2>
      <p class="muted">
        {{ weakTopic ? weakTopic.reason : "练习记录不足时，系统会优先推荐最近加入的语料。" }}
      </p>
    </div>
    <div class="hero-actions">
      <button class="primary-btn" type="button">开始今日训练</button>
      <button class="secondary-btn" type="button">只练薄弱语料</button>
    </div>
  </section>
</template>
