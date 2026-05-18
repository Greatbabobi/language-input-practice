<script setup lang="ts">
import type { AppStore } from "../composables/useAppStore";
import type { TrainingModeId } from "../domain/types";
import DailyFocusCard from "../components/DailyFocusCard.vue";
import RightRail from "../components/RightRail.vue";
import TrainingEntryGrid from "../components/TrainingEntryGrid.vue";

defineProps<{ store: AppStore }>();
const emit = defineEmits<{ startPractice: [mode: TrainingModeId] }>();
</script>

<template>
  <main class="main-content">
    <div class="dashboard-title-row" data-testid="dashboard-title-row">
      <h1>今日训练</h1>
      <p>根据错题、薄弱 topic 和待复习语料生成</p>
    </div>
    <DailyFocusCard :weak-topic="store.weakTopic.value" />
    <TrainingEntryGrid @start="emit('startPractice', $event)" />
  </main>
  <RightRail :store="store" />
</template>
