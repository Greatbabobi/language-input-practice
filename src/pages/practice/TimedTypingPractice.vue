<script setup lang="ts">
import { computed, ref } from "vue";
import type { AppStore } from "../../composables/useAppStore";
import { scoreTyping } from "../../domain/scoring";

const props = defineProps<{ store: AppStore }>();
const card = computed(() => props.store.corpusForCurrentStudent.value[0]);
const answer = ref("");
const result = ref("");

function submit() {
  const score = scoreTyping(card.value?.english ?? "", answer.value);
  result.value = `输入准确率 ${Math.round(score.accuracy * 100)}%`;
}
</script>

<template>
  <section class="editor-card">
    <h1>计时打字</h1>
    <p>{{ card?.english }}</p>
    <textarea v-model="answer" rows="5" />
    <button class="primary-btn" type="button" @click="submit">提交</button>
    <p>{{ result }}</p>
  </section>
</template>
