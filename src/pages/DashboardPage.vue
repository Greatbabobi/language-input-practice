<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";
import type { TrainingModeId } from "../domain/types";
import DailyFocusCard from "../components/DailyFocusCard.vue";
import RightRail from "../components/RightRail.vue";
import TrainingEntryGrid from "../components/TrainingEntryGrid.vue";

defineProps<{ store: AppStore }>();
const emit = defineEmits<{ startPractice: [mode: TrainingModeId] }>();

const todayRecords = [
  { time: "09:20", training: "语料库复习", topic: "工作方式 · 线上办公", result: "8 / 10 条", status: "已完成" },
  { time: "09:38", training: "中译英输出", topic: "教育 · 学习品质", result: "2 / 3 题", status: "待复盘" },
  { time: "待开始", training: "改写训练", topic: "工作 · 团队管理", result: "0 / 2 题", status: "未开始" }
];
</script>

<template>
  <main class="main-content dashboard-page">
    <div class="dashboard-title-row page-title" data-testid="dashboard-title-row">
      <div>
        <h1>今日训练</h1>
        <p>根据错题、薄弱 topic 和待复习语料生成。</p>
      </div>
      <div class="day-switcher" data-testid="day-switcher">
        <button type="button">‹ 昨天</button>
        <span>2026-05-19</span>
        <button type="button">明天 ›</button>
      </div>
    </div>

    <section class="training-layout">
      <div class="main-column">
        <DailyFocusCard :weak-topic="store.weakTopic.value" @start-review="emit('startPractice', 'corpus-review')" />
        <TrainingEntryGrid @start="emit('startPractice', $event)" />

        <div class="section-head">
          <h2>今日训练记录</h2>
          <p>自动记录完成情况和正确率</p>
        </div>

        <section class="dashboard-record-table" data-testid="today-record-table">
          <table>
            <thead>
              <tr>
                <th>时间</th>
                <th>训练</th>
                <th>topic</th>
                <th>结果</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in todayRecords" :key="`${record.time}-${record.training}`">
                <td>{{ record.time }}</td>
                <td>{{ record.training }}</td>
                <td>{{ record.topic }}</td>
                <td>{{ record.result }}</td>
                <td><span class="status-pill">{{ record.status }}</span></td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <RightRail :store="store" />
    </section>
  </main>
</template>
