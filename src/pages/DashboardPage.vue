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
    <DailyFocusCard :weak-topic="store.weakTopic.value" />
    <TrainingEntryGrid @start="emit('startPractice', $event)" />
  </main>
  <RightRail :store="store" />
</template>
