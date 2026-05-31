<script setup lang="ts">
import { computed } from "vue";
import type { AppStore } from "../composables/useAppStore";
import type { ReviewQueueItem } from "../domain/types";

const props = defineProps<{ store: AppStore }>();

const previewQueueItems = [
  { id: "preview-ai-1", sourceLabel: "作文批改 AI 抓取", englishDraft: "Remote work can reduce commuting stress and improve work-life balance." },
  { id: "preview-upload-1", sourceLabel: "用户上传", englishDraft: "Early exposure to teamwork helps children develop social adaptability." },
  { id: "preview-manual-1", sourceLabel: "按 topic 手动输入", englishDraft: "Governments should allocate resources to preventive healthcare." },
  { id: "preview-ai-2", sourceLabel: "作文批改 AI 抓取", englishDraft: "Flexible working arrangements can improve employee autonomy." },
  { id: "preview-upload-2", sourceLabel: "用户上传", englishDraft: "Public libraries provide equal access to educational resources." },
  { id: "preview-manual-2", sourceLabel: "按 topic 手动输入", englishDraft: "Advertising can shape children's consumption habits at an early age." }
];

function getSourceLabel(source: ReviewQueueItem["source"]) {
  if (source === "essay-ai") return "作文批改 AI 抓取";
  if (source === "upload") return "用户上传";
  return "按 topic 手动输入";
}

const queueItems = computed(() => {
  const currentItems = props.store.queueForCurrentStudent.value.slice(0, 6).map((item) => ({
    id: item.id,
    sourceLabel: getSourceLabel(item.source),
    englishDraft: item.englishDraft
  }));

  if (currentItems.length >= 6) return currentItems;

  const fillCount = 6 - currentItems.length;
  return [...currentItems, ...previewQueueItems.slice(currentItems.length, currentItems.length + fillCount)];
});
</script>

<template>
  <aside class="right-rail dashboard-rail sticky-rail" data-testid="right-rail">
    <section class="rail-section" data-testid="review-queue-card">
      <div class="rail-head">
        <h2>待入库语料</h2>
        <span>{{ queueItems.length }} 条</span>
      </div>
      <div class="queue-list" data-testid="review-queue-list">
        <article v-for="item in queueItems" :key="item.id" class="queue-item" data-testid="dashboard-queue-item">
          <span>{{ item.sourceLabel }}</span>
          <p>{{ item.englishDraft }}</p>
        </article>
      </div>
    </section>

    <section class="rail-section">
      <div class="rail-head">
        <h2>今日目标</h2>
        <button type="button">自行设置</button>
      </div>
      <div class="goal-body">
        <div class="goal-percent">
          <b>68%</b>
          <span>已完成</span>
        </div>
      <div class="progress"><span style="width: 68%" /></div>
      <div class="goal-row"><span>语料库复习</span><b>8 / {{ store.currentStudent.value.dailyGoal.reviewCards }} 条</b></div>
      <div class="goal-row"><span>中译英输出</span><b>2 / {{ store.currentStudent.value.dailyGoal.zhToEnPrompts }} 题</b></div>
      <div class="goal-row"><span>改写训练</span><b>1 / {{ store.currentStudent.value.dailyGoal.rewritePrompts }} 题</b></div>
      <div class="goal-row"><span>搭配测试</span><b>未开始</b></div>
      </div>
    </section>
  </aside>
</template>
