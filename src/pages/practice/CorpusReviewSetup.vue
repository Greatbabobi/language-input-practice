<script setup lang="ts">
import type { CorpusReviewVariant } from "../../domain/types";

defineEmits<{ select: [variant: CorpusReviewVariant] }>();
</script>

<template>
  <section class="editor-card">
    <h1>选择复习方式</h1>
    <p>计时填空和计时打字共享同一批语料库复习内容。</p>
    <div class="practice-actions">
      <button data-testid="variant-timed-cloze" class="primary-btn" type="button" @click="$emit('select', 'timed-cloze')">
        计时填空
      </button>
      <button data-testid="variant-timed-typing" class="secondary-btn" type="button" @click="$emit('select', 'timed-typing')">
        计时打字
      </button>
    </div>
  </section>
</template>
