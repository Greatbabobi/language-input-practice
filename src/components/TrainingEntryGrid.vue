<script setup lang="ts">
import type { TrainingModeId } from "../domain/types";

const emit = defineEmits<{ start: [mode: TrainingModeId] }>();

const entries: Array<{
  id: TrainingModeId;
  label: string;
  pill: string;
  description: string;
  action: string;
}> = [
  {
    id: "corpus-review",
    label: "语料库复习",
    pill: "推荐先做",
    description: "复习已收入语料库的句子，进入后选择计时填空或计时打字。",
    action: "进入复习"
  },
  {
    id: "zh-to-en",
    label: "中译英输出",
    pill: "迁移表达",
    description: "根据中文论点或释义，还原为更自然的英文表达。",
    action: "开始训练"
  },
  {
    id: "rewrite",
    label: "改写训练",
    pill: "句式迁移",
    description: "围绕同一语料练习同义替换、结构变化和论证展开。",
    action: "开始训练"
  },
  {
    id: "collocation",
    label: "搭配测试",
    pill: "collocation",
    description: "集中检查动词、名词、形容词和学术表达搭配。",
    action: "开始测试"
  }
];
</script>

<template>
  <section>
    <div class="section-head">
      <h2>练习入口</h2>
      <p>4 个入口；语料库复习进入后选择填空或打字</p>
    </div>
    <div class="practice-grid training-grid" data-testid="training-grid">
      <article v-for="entry in entries" :key="entry.id" class="practice-card" :class="{ active: entry.id === 'corpus-review' }">
        <div class="practice-title">
          <h3>{{ entry.label }}</h3>
          <span class="practice-pill">{{ entry.pill }}</span>
        </div>
        <p>{{ entry.description }}</p>
        <button :data-testid="`training-${entry.id}`" class="wide-btn" type="button" @click="emit('start', entry.id)">
          {{ entry.action }}
        </button>
      </article>
    </div>
  </section>
</template>
