<script setup lang="ts">
import { ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import type { CorpusReviewVariant, TrainingModeId } from "../../domain/types";
import CorpusReviewSetup from "./CorpusReviewSetup.vue";
import TimedClozePractice from "./TimedClozePractice.vue";
import TimedTypingPractice from "./TimedTypingPractice.vue";
import ZhToEnPractice from "./ZhToEnPractice.vue";
import RewritePractice from "./RewritePractice.vue";
import CollocationPractice from "./CollocationPractice.vue";

defineProps<{ store: AppStore; mode: TrainingModeId }>();
const emit = defineEmits<{ back: [] }>();
const variant = ref<CorpusReviewVariant | "">("");
</script>

<template>
  <main class="main-content page-grid compact-density practice-shell">
    <button data-testid="back-dashboard" class="secondary-btn back-button" type="button" @click="emit('back')">返回今日训练</button>
    <CorpusReviewSetup v-if="mode === 'corpus-review' && !variant" :store="store" @select="variant = $event" />
    <TimedClozePractice v-else-if="mode === 'corpus-review' && variant === 'timed-cloze'" :store="store" />
    <TimedTypingPractice v-else-if="mode === 'corpus-review' && variant === 'timed-typing'" :store="store" />
    <ZhToEnPractice v-else-if="mode === 'zh-to-en'" :store="store" />
    <RewritePractice v-else-if="mode === 'rewrite'" :store="store" />
    <CollocationPractice v-else-if="mode === 'collocation'" :store="store" />
  </main>
</template>
