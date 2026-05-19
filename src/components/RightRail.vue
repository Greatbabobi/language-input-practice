<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";

defineProps<{ store: AppStore }>();
</script>

<template>
  <aside class="right-rail sticky-rail" data-testid="right-rail">
    <div class="section-heading">
      <h2>待入库语料</h2>
      <span>{{ store.queueForCurrentStudent.value.length }} 条</span>
    </div>
    <div class="rail-card review-scroll-card" data-testid="review-queue-card">
      <div class="review-scroll-list" data-testid="review-queue-list">
        <article v-for="item in store.queueForCurrentStudent.value" :key="item.id" class="queue-preview">
          <span>{{ item.source === "essay-ai" ? "作文批改后 AI 抓取" : item.source === "upload" ? "用户上传" : "按 topic 手动输入" }}</span>
          <p>{{ item.englishDraft }}</p>
        </article>
        <p v-if="store.queueForCurrentStudent.value.length === 0" class="muted">当前没有待入库语料。</p>
      </div>
    </div>

    <div class="section-heading">
      <h2>今日目标</h2>
      <span>可自行设置</span>
    </div>
    <div class="rail-card goal-card">
      <strong class="goal-percent">68%</strong>
      <div class="progress"><span style="width: 68%" /></div>
      <div class="goal-row"><span>语料库复习</span><b>8 / {{ store.currentStudent.value.dailyGoal.reviewCards }} 条</b></div>
      <div class="goal-row"><span>中译英输出</span><b>2 / {{ store.currentStudent.value.dailyGoal.zhToEnPrompts }} 题</b></div>
      <div class="goal-row"><span>改写训练</span><b>1 / {{ store.currentStudent.value.dailyGoal.rewritePrompts }} 题</b></div>
      <div class="goal-row"><span>搭配测试</span><b>未开始</b></div>
    </div>
  </aside>
</template>
