<script setup lang="ts">
import type { AppStore } from "../../composables/useAppStore";
import CorpusReviewPractice from "./CorpusReviewPractice.vue";

defineProps<{ store: AppStore }>();
</script>

<template>
  <CorpusReviewPractice :store="store" variant="timed-typing" />
</template>
